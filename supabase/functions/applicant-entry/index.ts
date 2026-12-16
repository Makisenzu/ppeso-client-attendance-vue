// ==============================================================================
// Supabase Edge Function: applicant-entry
// Description: The public /applicant-entry page (PESO staff, no sign-in) adds one jobseeker's NSRP Form 1 to the
//              AGSURJOBS applicant registry (applicants.applicants) through the AGSURJOBS API:
//                POST {AGSURJOBS_API_URL}/applicants/register   add the row unless the same person is already there
//                                                               (one call, AGSURJOBS migration 178)
//              It also serves the form's pick lists, read live from the AGSURJOBS tables:
//                GET  {AGSURJOBS_API_URL}/core/{religions,courses,eligibilities,skills,skill_aliases}
//              The API key never reaches the browser. Insert only: nothing about any applicant is sent back.
//
// Requests:    POST { applicant: { …applicants.applicants columns… } }   → 201 { ok: true }
//              GET                                                       → 200 { religions, courses, eligibilities, skills }
// Errors:      400 / 409 / 413 / 502 { error } (messages safe to show)
// Secrets:     AGSURJOBS_API_KEY  key made in AGSURJOBS Admin → API, granted GET + POST on applicants.applicants and
//                                 GET on core.religions, core.courses, core.eligibilities, core.skills, core.skill_aliases
//              AGSURJOBS_API_URL  e.g. https://<project>.supabase.co/functions/v1/public-api/v1
// Deploy:      supabase functions deploy applicant-entry --no-verify-jwt
//              (public page: the anon key the client sends is not a user session)
// Privacy:     never log the body; it holds the jobseeker's personal data (PRIVACY.md rule 5).
// ==============================================================================

const API_URL = (Deno.env.get('AGSURJOBS_API_URL') ?? '').replace(/\/+$/, '')
const API_KEY = Deno.env.get('AGSURJOBS_API_KEY') ?? ''

const MAX_BODY_BYTES = 200_000
const MAX_TEXT = 300
const MAX_LIST = 30

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  // The browser asks before each cross-site POST; remembering the answer for a day saves that round trip per save
  'Access-Control-Max-Age': '86400',
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

// ─── Validation: only applicants.applicants columns the form fills, with the values AGSURJOBS accepts ───

type Row = Record<string, unknown>

const TEXT_FIELDS = [
  'middle_name', 'suffix', 'religion', 'tin', 'email', 'employment_type', 'unemployed_reason', 'self_employed_type',
  'household_id_4ps', 'disability_others', 'ofw_country', 'former_ofw_country', 'other_skills_specified', 'assessed_by_name',
] as const
const BOOLEAN_FIELDS = ['is_4ps_beneficiary', 'has_disability', 'is_ofw', 'is_former_ofw', 'currently_in_school'] as const
const NUMBER_FIELDS = ['age', 'height_ft', 'months_looking_for_work'] as const
const DATE_FIELDS = ['former_ofw_return_date', 'assessment_date'] as const
const TEXT_LIST_FIELDS = [
  'contact_numbers', 'disabilities', 'other_skills', 'preferred_occupations', 'preferred_local_locations',
  'preferred_overseas_locations', 'job_type_preference', 'referred_programs', 'documents_submitted',
] as const
const OBJECT_LIST_FIELDS = [
  'educational_background', 'vocational_trainings', 'eligibilities', 'work_experiences', 'language_proficiencies',
] as const

const SEX = ['Male', 'Female']
const CIVIL_STATUS = ['Single', 'Married', 'Widowed', 'Separated', 'Solo Parent']
const EMPLOYMENT_STATUS = ['Employed', 'Unemployed']
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const todayIso = () => new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10) // Philippine date

function cleanText(value: unknown, field: string): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string') throw new HttpError(400, `Invalid ${field}.`)
  const text = value.trim()
  if (text.length > MAX_TEXT) throw new HttpError(400, `${field} is too long.`)
  return text || null
}

function requireText(value: unknown, field: string, label: string): string {
  const text = cleanText(value, field)
  if (!text) throw new HttpError(400, `Enter the ${label}.`)
  return text
}

function cleanDate(value: unknown, field: string): string | null {
  const text = cleanText(value, field)
  if (!text) return null
  if (!ISO_DATE.test(text) || Number.isNaN(Date.parse(text))) throw new HttpError(400, `Invalid ${field}.`)
  if (text > todayIso()) throw new HttpError(400, `${field} cannot be in the future.`)
  return text
}

/** Plain JSON values only (strings, numbers, booleans, null) inside list rows, each string capped */
function cleanObject(value: unknown, field: string): Row {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, `Invalid ${field}.`)
  const out: Row = {}
  for (const [key, item] of Object.entries(value as Row).slice(0, 20)) {
    if (!/^[a-z_]{1,40}$/.test(key)) throw new HttpError(400, `Invalid ${field}.`)
    if (item === null || typeof item === 'boolean' || (typeof item === 'number' && Number.isFinite(item))) out[key] = item
    else if (typeof item === 'string') out[key] = item.trim().slice(0, MAX_TEXT)
    else throw new HttpError(400, `Invalid ${field}.`)
  }
  return out
}

function validate(input: unknown): Row {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError(400, 'Send the jobseeker’s details.')
  const a = input as Row
  const row: Row = {
    surname: requireText(a.surname, 'surname', 'surname'),
    first_name: requireText(a.first_name, 'first_name', 'first name'),
  }

  const birthdate = cleanDate(a.date_of_birth, 'date_of_birth')
  if (!birthdate) throw new HttpError(400, 'Enter the date of birth.')
  row.date_of_birth = birthdate

  if (!SEX.includes(String(a.sex))) throw new HttpError(400, 'Select the sex.')
  row.sex = a.sex
  if (!CIVIL_STATUS.includes(String(a.civil_status))) throw new HttpError(400, 'Select the civil status.')
  row.civil_status = a.civil_status
  if (!EMPLOYMENT_STATUS.includes(String(a.employment_status))) throw new HttpError(400, 'Select the employment status.')
  row.employment_status = a.employment_status

  for (const field of TEXT_FIELDS) row[field] = cleanText(a[field], field)
  for (const field of DATE_FIELDS) row[field] = cleanDate(a[field], field)
  for (const field of BOOLEAN_FIELDS) row[field] = a[field] === true
  for (const field of NUMBER_FIELDS) {
    const value = a[field]
    if (value === null || value === undefined) row[field] = null
    else if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value < 1000) row[field] = value
    else throw new HttpError(400, `Invalid ${field}.`)
  }
  for (const field of TEXT_LIST_FIELDS) {
    const value = a[field]
    if (value === null || value === undefined) row[field] = null
    else if (Array.isArray(value) && value.length <= MAX_LIST && value.every((item) => typeof item === 'string')) {
      const items = value.map((item) => item.trim().slice(0, MAX_TEXT)).filter(Boolean)
      row[field] = items.length ? items : null
    } else throw new HttpError(400, `Invalid ${field}.`)
  }
  for (const field of OBJECT_LIST_FIELDS) {
    const value = a[field]
    if (value === null || value === undefined) row[field] = null
    else if (Array.isArray(value) && value.length <= MAX_LIST) {
      row[field] = value.length ? value.map((item) => cleanObject(item, field)) : null
    } else throw new HttpError(400, `Invalid ${field}.`)
  }

  if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(row.email))) throw new HttpError(400, 'Enter a valid email address.')
  // As AGSURJOBS' New Applicant Entry: the mobile number first, then any landline or other number, as typed
  if (!(row.contact_numbers as string[] | null)?.length) throw new HttpError(400, 'Enter the primary contact number.')
  if ((row.contact_numbers as string[]).some((n) => !/^[0-9+()\-\s]{7,20}$/.test(n))) {
    throw new HttpError(400, 'Contact numbers may only have digits, spaces, +, - and parentheses.')
  }

  // Address: the PSGC names the page picked, plus the optional street lines
  const address = cleanObject(a.address, 'address')
  const province = requireText(address.province, 'province', 'province')
  const municipality = requireText(address.municipality, 'municipality', 'city / municipality')
  const barangay = requireText(address.barangay, 'barangay', 'barangay')
  row.address = {
    houseNumber: cleanText(address.houseNumber, 'house number') ?? undefined,
    street: cleanText(address.street, 'street') ?? undefined,
    village: cleanText(address.village, 'village') ?? undefined,
    barangay,
    municipality,
    province,
    region: cleanText(address.region, 'region') ?? 'Region XIII (Caraga)',
  }

  row.assessment_date ??= todayIso()
  return row
}

// ─── AGSURJOBS API ───

/** Lower case, letters and digits only: "Dela Cruz" = "DELA CRUZ" = "dela-cruz" */
const nameKey = (value: unknown) => String(value ?? '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')

async function callApi(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'x-api-key': API_KEY, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    throw new HttpError(502, 'AGSURJOBS can’t be reached right now. Please try again.')
  }
}

async function apiError(response: Response): Promise<HttpError> {
  if (response.status === 401 || response.status === 403) {
    console.error('applicant-entry: the AGSURJOBS API refused the key', response.status)
    return new HttpError(502, 'The connection to AGSURJOBS isn’t set up correctly. Tell the system administrator.')
  }
  const body = await response.json().catch(() => null)
  const message = body && typeof body.error === 'string' ? body.error : ''
  console.error('applicant-entry: AGSURJOBS API error', response.status)
  return response.status >= 500
    ? new HttpError(502, 'AGSURJOBS couldn’t save the entry right now. Please try again.')
    : new HttpError(400, message ? `AGSURJOBS refused the entry: ${message}` : 'AGSURJOBS refused the entry.')
}

const duplicateError = (row: Row) =>
  new HttpError(409, `${row.first_name} ${row.surname}, born ${row.date_of_birth}, is already in the applicant registry.`)

/** True when AGSURJOBS doesn't have the register route yet (migration 178 not run, or public-api not redeployed) */
async function registerMissing(response: Response): Promise<boolean> {
  if (response.status === 404 || response.status === 405) return true
  if (response.status !== 400) return false
  const body = await response.clone().json().catch(() => null)
  return typeof body?.error === 'string' && body.error.includes('api_register_applicant')
}

/**
 * Adds the applicant unless the same person (date of birth, surname, first name, middle name when both have one) is
 * already in the registry: one AGSURJOBS call that checks and inserts under a lock.
 */
async function register(row: Row) {
  const response = await callApi('/applicants/register', { method: 'POST', body: JSON.stringify(row) })
  if (response.status === 409) throw duplicateError(row)
  if (response.ok) return
  if (await registerMissing(response)) return registerTwoCalls(row)
  throw await apiError(response)
}

/** Until AGSURJOBS has /applicants/register: look up the applicants born that day, then add the row */
async function registerTwoCalls(row: Row) {
  const query = new URLSearchParams({
    date_of_birth: String(row.date_of_birth),
    select: 'id,surname,first_name,middle_name',
    limit: '1000',
  })
  const found = await callApi(`/applicants/applicants?${query}`)
  if (!found.ok) throw await apiError(found)
  const { data } = (await found.json()) as { data: Row[] }
  const duplicate = (data ?? []).some(
    (other) =>
      nameKey(other.surname) === nameKey(row.surname) &&
      nameKey(other.first_name) === nameKey(row.first_name) &&
      (!other.middle_name || !row.middle_name || nameKey(other.middle_name) === nameKey(row.middle_name))
  )
  if (duplicate) throw duplicateError(row)
  const inserted = await callApi('/applicants/applicants', { method: 'POST', body: JSON.stringify(row) })
  if (!inserted.ok) throw await apiError(inserted)
}

// ─── Pick lists (GET) ───

const PAGE_SIZE = 1000
const LISTS_TTL_MS = 5 * 60_000

type ListRow = Record<string, unknown> & { name: string; sort_order: number }

/** Every row of one AGSURJOBS table, a page (the API's maximum) at a time */
async function getAll(path: string, params: Record<string, string>): Promise<Row[]> {
  const rows: Row[] = []
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const query = new URLSearchParams({ ...params, limit: String(PAGE_SIZE), offset: String(offset) })
    const response = await callApi(`${path}?${query}`)
    if (!response.ok) throw await apiError(response)
    const { data } = (await response.json()) as { data: Row[] }
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE_SIZE) return rows
  }
}

/** Same order as AGSURJOBS' pickers: sort order, then name ("None" / "Others" last) */
const bySortThenName = (a: ListRow, b: ListRow) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)

async function loadLists() {
  const active = { is_active: 'true' }
  const [religions, courses, eligibilities, skills, aliases] = await Promise.all([
    getAll('/core/religions', { ...active, select: 'name,requires_specify,sort_order' }),
    getAll('/core/courses', { ...active, select: 'level,name,abbreviation,field,requires_specify,sort_order' }),
    getAll('/core/eligibilities', { ...active, select: 'kind,name,abbreviation,issuer,requires_specify,sort_order' }),
    getAll('/core/skills', { ...active, select: 'id,name,category,sort_order' }),
    getAll('/core/skill_aliases', { select: 'skill_id,alias' }),
  ])
  const aliasesBySkill = new Map<unknown, string[]>()
  for (const row of aliases) {
    const list = aliasesBySkill.get(row.skill_id) ?? []
    list.push(String(row.alias))
    aliasesBySkill.set(row.skill_id, list)
  }
  return {
    religions: (religions as ListRow[]).sort(bySortThenName),
    courses: (courses as ListRow[]).sort(bySortThenName),
    eligibilities: (eligibilities as ListRow[]).sort(bySortThenName),
    skills: (skills as ListRow[]).sort(bySortThenName).map(({ id, ...skill }) => ({ ...skill, aliases: aliasesBySkill.get(id) ?? [] })),
  }
}

/** Shared by the requests this instance serves: the lists change rarely, and every encoder opens the page */
let listsCache: { at: number; body: Promise<Awaited<ReturnType<typeof loadLists>>> } | null = null

function cachedLists() {
  if (!listsCache || Date.now() - listsCache.at > LISTS_TTL_MS) {
    const body = loadLists()
    listsCache = { at: Date.now(), body }
    body.catch(() => {
      if (listsCache?.body === body) listsCache = null
    })
  }
  return listsCache.body
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS })
  if (req.method !== 'POST' && req.method !== 'GET') return json({ error: 'Method not allowed.' }, 405)
  if (!API_URL || !API_KEY) {
    console.error('applicant-entry: AGSURJOBS_API_URL / AGSURJOBS_API_KEY not set')
    return json({ error: 'The connection to AGSURJOBS isn’t set up yet. Tell the system administrator.' }, 500)
  }

  if (req.method === 'GET') {
    try {
      return json(await cachedLists(), 200)
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status)
      console.error('applicant-entry lists failed:', error instanceof Error ? error.name : 'unknown error')
      return json({ error: 'Could not load the AGSURJOBS lists.' }, 502)
    }
  }

  try {
    const text = await req.text()
    if (text.length > MAX_BODY_BYTES) throw new HttpError(413, 'The entry is too large.')
    let body: { applicant?: unknown }
    try {
      body = JSON.parse(text)
    } catch {
      throw new HttpError(400, 'Send the jobseeker’s details as JSON.')
    }

    const row = validate(body.applicant)
    await register(row)
    return json({ ok: true }, 201)
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status)
    console.error('applicant-entry failed:', error instanceof Error ? error.name : 'unknown error')
    return json({ error: 'Could not save the entry. Please try again.' }, 500)
  }
})
