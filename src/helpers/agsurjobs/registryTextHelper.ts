import type { ApplicantInsert } from '@/types/agsurjobs/applicantEntry'
import type { ReferenceLists } from '@/types/agsurjobs/referenceList'

/** Kept in capitals by titleCase: Roman numerals and the abbreviations encoders write on NSRP forms. */
const KEEP_UPPER = new Set([
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'NC', 'TESDA', 'PESO', 'DOLE', 'DSWD', 'OFW', 'PWD', 'LGU', 'CSC', 'PRC', 'LET', 'CPA', 'TIN', 'ID',
  'BS', 'AB', 'BSED', 'BEED', 'BSIT', 'BSBA', 'BSA', 'BSN', 'BSCS', 'BSCRIM', 'SHS', 'JHS', 'ALS',
  'STEM', 'ABM', 'HUMSS', 'TVL', 'GAS', 'ICT', 'CSS', 'SMAW', 'HRM', 'IT', 'HR',
  'USA', 'UAE', 'UK', 'KSA', 'NCR', 'BARMM',
])

/**
 * Entries are typed in capitals (the inputs show uppercase); the registry stores them with a capital first letter:
 * "RIVERA" → "Rivera", "DELA CRUZ-SANTOS" → "Dela Cruz-Santos", "O'BRIEN" → "O'Brien", "NC II" stays "NC II".
 */
export function titleCase(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/[\p{L}\p{N}]+/gu, (word, offset: number, whole: string) => {
      if (KEEP_UPPER.has(word.toUpperCase())) return word.toUpperCase()
      // After an apostrophe only a name prefix gets a capital (O'Brien), never a possessive (Juan's)
      if (whole[offset - 1] === "'" && !/(^|[\s(\-/])\p{L}$/u.test(whole.slice(0, offset - 1))) return word
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
}

/** Lower-cased listed name → the name as the AGSURJOBS list spells it (courses, religions, eligibilities, skills) */
export type ListedNames = Map<string, string>

/** The live AGSURJOBS pick lists, including every skill's other wordings */
export function toListedNames(lists: ReferenceLists): ListedNames {
  const names: ListedNames = new Map()
  const add = (name: string | null | undefined) => {
    if (name) names.set(name.trim().toLowerCase(), name)
  }
  lists.skills.forEach((row) => {
    add(row.name)
    row.aliases.forEach(add)
  })
  lists.religions.forEach((row) => add(row.name))
  lists.courses.forEach((row) => add(row.name))
  lists.eligibilities.forEach((row) => add(row.name))
  return names
}

const number = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : typeof value === 'string' && value.trim() && Number.isFinite(Number(value)) ? Number(value) : null

/**
 * The row as the registry stores it: free text in title case, except a value matching a pick list entry, which keeps
 * the list's spelling ("Bachelor of Science in Information Technology", "Iglesia ni Cristo"). Email in lower case;
 * numbers cleared in the form (empty strings) become null. Dropdown values, IDs, TIN, numbers and dates are untouched.
 */
export function toRegistryCase(row: ApplicantInsert, listed: ListedNames): ApplicantInsert {
  const text = (value: string | null | undefined) => {
    if (!value?.trim()) return value ?? null
    return listed.get(value.trim().toLowerCase()) ?? titleCase(value)
  }
  const req = (value: string | undefined) => text(value) ?? ''
  const list = (values: string[] | null) => (values ? values.map((value) => req(value)) : null)
  /** Comma-separated skill text (SkillTextPicker) */
  const commaList = (value: string | null | undefined) =>
    value ? value.split(',').map((item) => req(item)).filter(Boolean).join(', ') : (value ?? null)

  return {
    ...row,
    first_name: req(row.first_name),
    middle_name: text(row.middle_name),
    surname: req(row.surname),
    suffix: text(row.suffix),
    age: number(row.age),
    religion: text(row.religion),
    height_ft: number(row.height_ft),
    email: row.email ? row.email.trim().toLowerCase() : null,
    address: {
      ...row.address,
      houseNumber: text(row.address.houseNumber) ?? undefined,
      street: text(row.address.street) ?? undefined,
      village: text(row.address.village) ?? undefined,
    },
    months_looking_for_work: number(row.months_looking_for_work),
    self_employed_type: text(row.self_employed_type),
    disability_others: text(row.disability_others),
    ofw_country: text(row.ofw_country),
    former_ofw_country: text(row.former_ofw_country),
    educational_background:
      row.educational_background?.map((e) => ({
        ...e,
        school: req(e.school),
        course: req(e.course),
        awards: req(e.awards),
        undergraduate_level_reached: req(e.undergraduate_level_reached),
      })) ?? null,
    work_experiences:
      row.work_experiences?.map((w) => ({
        ...w,
        company_name: req(w.company_name),
        address: req(w.address),
        position: req(w.position),
        job_title: req(w.job_title),
      })) ?? null,
    vocational_trainings:
      row.vocational_trainings?.map((v) => ({
        ...v,
        course_training_title: req(v.course_training_title),
        duration: req(v.duration),
        training_institution: req(v.training_institution),
        skills_acquired: commaList(v.skills_acquired) ?? '',
        certificates_received: req(v.certificates_received),
      })) ?? null,
    eligibilities:
      row.eligibilities?.map((el) => ({
        ...el,
        eligibility_title: req(el.eligibility_title),
        place_of_examination: req(el.place_of_examination),
      })) ?? null,
    language_proficiencies: row.language_proficiencies?.map((l) => ({ ...l, language: req(l.language) })) ?? null,
    other_skills: list(row.other_skills),
    other_skills_specified: commaList(row.other_skills_specified),
    preferred_occupations: list(row.preferred_occupations),
    preferred_local_locations: list(row.preferred_local_locations),
    preferred_overseas_locations: list(row.preferred_overseas_locations),
    assessed_by_name: text(row.assessed_by_name),
  }
}

/** "Dela Cruz, Juan P. Jr." for the saved-this-visit list */
export function formatSavedName(row: Pick<ApplicantInsert, 'surname' | 'first_name' | 'middle_name' | 'suffix'>): string {
  const middle = row.middle_name ? ` ${row.middle_name.charAt(0).toUpperCase()}.` : ''
  const suffix = row.suffix ? ` ${row.suffix}` : ''
  return `${row.surname}, ${row.first_name}${middle}${suffix}`
}
