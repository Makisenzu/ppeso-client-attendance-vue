import { computeAge, todayIso } from '@/helpers/common/dataEntryHelper'
import { contactDigits, isValidContactNumber } from '@/helpers/common/contactNumberHelper'
import type {
  ApplicantFormData,
  ApplicantFormErrors,
  ApplicantLocation,
  ApplicantPayload,
  EducationItem,
  EligibilityItem,
  LanguageItem,
  VocationalTrainingItem,
  WorkExperienceItem,
} from '@/types/common/applicantEntry'
import type { SearchSelectOption } from '@/types/common/searchSelect'

// ─── Options: the same values the AGSURJOBS NSRP entry form stores ───

const toOptions = (values: readonly string[]): SearchSelectOption[] => values.map((value) => ({ value, label: value }))

export const APPLICANT_SEX_OPTIONS = toOptions(['Male', 'Female'])
/**
 * Same list as AGSURJOBS core.religions (supabase/seeds/001_core_religions_courses.sql there, PSA 2020 census groups),
 * copied because this app can't read the AGSURJOBS database. "Others" asks for the religion in a text box.
 */
export const RELIGION_OTHERS = 'Others'
export const RELIGION_OPTIONS = toOptions([
  'Roman Catholic',
  'Islam',
  'Iglesia ni Cristo',
  'Evangelical (Philippine Council of Evangelical Churches)',
  'Seventh-day Adventist',
  'Aglipay (Iglesia Filipina Independiente)',
  'Bible Baptist Church',
  'United Church of Christ in the Philippines (UCCP)',
  "Jehovah's Witnesses",
  'Church of Christ',
  'Jesus Is Lord Church Worldwide',
  'Born Again Christian',
  'The Church of Jesus Christ of Latter-day Saints',
  'Members Church of God International (MCGI)',
  'Kingdom of Jesus Christ, The Name Above Every Name',
  'Apostolic Catholic Church',
  'Iglesia Evangelica Metodista en las Islas Filipinas (IEMELIF)',
  'United Methodist Church',
  'Lutheran Church in the Philippines',
  'Episcopal Church in the Philippines',
  'Convention of Philippine Baptist Churches',
  'Assemblies of God',
  'Foursquare Gospel Church',
  'Other Protestant',
  'Buddhism',
  'Hinduism',
  'Judaism',
  'Indigenous / Tribal Religion',
  'None',
  RELIGION_OTHERS,
])

export const APPLICANT_CIVIL_STATUS_OPTIONS = toOptions(['Single', 'Married', 'Widowed', 'Separated', 'Solo Parent'])
export const SUFFIX_OPTIONS = toOptions(['Jr.', 'Sr.', 'II', 'III', 'IV', 'V'])

export const EMPLOYMENT_OPTIONS = toOptions(['Employed', 'Self-Employed', 'Unemployed'])
export const EMPLOYMENT_TYPE_OPTIONS = toOptions(['Wage employed', 'Self-employed'])
export const UNEMPLOYED_REASON_OPTIONS: SearchSelectOption[] = [
  ...toOptions(['Fresh Graduate', 'Finished Contract', 'Resigned', 'Laid Off / Terminated', 'Retired', 'Family Responsibilities']),
  { value: 'Other', label: 'Other Reasons' },
]

export const DISABILITY_OPTIONS = [
  'Visual',
  'Hearing',
  'Speech',
  'Physical / Orthopedic',
  'Mental / Psychosocial',
  'Chronic Illness / Learning Disability',
] as const

export const EDUCATION_LEVEL_OPTIONS = toOptions([
  'Elementary',
  'Secondary / High School',
  'Senior High School',
  'Technical-Vocational',
  'College / Tertiary',
  'Post-Graduate / Masteral',
])

export const STATUS_OF_APPOINTMENT_OPTIONS = toOptions(['Permanent', 'Contractual', 'Part-time', 'Probationary', 'Job Order', 'Casual'])

export const SKILL_OPTIONS = [
  'Auto Mechanic',
  'Beautician',
  'Carpentry Work',
  'Computer Literate',
  'Domestic Chores',
  'Driver',
  'Electrician',
  'Embroidery',
  'Gardening',
  'Masonry',
  'Painter/Artist',
  'Painting Jobs',
  'Photography',
  'Plumbing',
  'Sewing Dresses',
  'Stenography',
  'Tailoring',
] as const

export const JOB_TYPE_OPTIONS = ['Full-Time', 'Part-Time', 'Contractual', 'Project-Based', 'Remote / Work From Home'] as const
export const PROGRAM_OPTIONS = ['SPES', 'GIP', 'TUPAD', 'JobStart', 'DILEEP', 'TESDA Training'] as const
export const DOCUMENT_OPTIONS = ['NSRP', 'Resume', 'Application Letter', 'TOR/Form 137/Form 138/Diploma', 'Certificates'] as const

export const LANGUAGE_ABILITIES = ['read', 'write', 'speak', 'understand'] as const
const DEFAULT_LANGUAGES = ['English', 'Tagalog / Filipino', 'Cebuano / Bisaya']

// ─── Empty rows ───

export const emptyEducation = (): EducationItem => ({
  level: '',
  school: '',
  course: '',
  year_graduated: '',
  awards: '',
  undergraduate_level_reached: '',
})

export const emptyTraining = (): VocationalTrainingItem => ({
  course_training_title: '',
  duration: '',
  training_institution: '',
  skills_acquired: '',
  certificates_received: '',
})

export const emptyEligibility = (): EligibilityItem => ({
  eligibility_title: '',
  rating: '',
  date_of_examination: '',
  place_of_examination: '',
})

export const emptyWork = (): WorkExperienceItem => ({
  company_name: '',
  address: '',
  position: '',
  inclusive_dates: '',
  number_of_months: '',
  monthly_salary: '',
  status_of_appointment: '',
})

export const emptyLanguage = (language = ''): LanguageItem => ({
  language,
  read: false,
  write: false,
  speak: false,
  understand: false,
})

export function emptyApplicantForm(): ApplicantFormData {
  return {
    surname: '',
    firstName: '',
    middleName: '',
    suffix: '',
    birthdate: '',
    sex: '',
    civilStatus: '',
    religion: '',
    religionOther: '',
    heightFt: '',
    tin: '',
    contactNumbers: [''],
    email: '',
    houseNumber: '',
    street: '',
    village: '',
    employment: '',
    employmentType: 'Wage employed',
    selfEmployedType: '',
    unemployedReason: '',
    monthsLookingForWork: '',
    is4ps: false,
    householdId4ps: '',
    hasDisability: false,
    disabilities: [],
    disabilityOthers: '',
    isOfw: false,
    ofwCountry: '',
    isFormerOfw: false,
    formerOfwCountry: '',
    formerOfwReturnDate: '',
    currentlyInSchool: false,
    education: [emptyEducation()],
    trainings: [],
    eligibilities: [],
    work: [],
    languages: DEFAULT_LANGUAGES.map((name) => emptyLanguage(name)),
    skills: [],
    otherSkills: '',
    preferredOccupations: '',
    preferredLocalLocations: '',
    preferredOverseasLocations: '',
    jobTypes: [],
    referredPrograms: [],
    documentsSubmitted: [],
    assessedBy: '',
  }
}

// ─── Validation ───

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateApplicantForm(form: ApplicantFormData, location: ApplicantLocation | null): ApplicantFormErrors {
  const errors: ApplicantFormErrors = {}
  if (!form.surname.trim()) errors.surname = 'Enter the surname.'
  if (!form.firstName.trim()) errors.firstName = 'Enter the first name.'
  if (!form.birthdate) errors.birthdate = 'Enter the date of birth.'
  else if (form.birthdate > todayIso()) errors.birthdate = 'The date of birth cannot be in the future.'
  else if ((computeAge(form.birthdate) ?? 0) < 15) errors.birthdate = 'Jobseekers must be at least 15 years old.'
  if (!form.sex) errors.sex = 'Select the sex.'
  if (!form.civilStatus) errors.civilStatus = 'Select the civil status.'
  if (!form.employment) errors.employment = 'Select the employment status.'
  if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Enter a valid email address.'
  if (form.contactNumbers.some((n) => n.trim() && !isValidContactNumber(n))) {
    errors.contactNumbers = 'Contact numbers are 11 digits starting with 09 (0912-345-6789).'
  }
  if (!location) errors.location = 'Select the province, city / municipality and barangay.'
  return errors
}

// ─── Form → applicants.applicants row ───

const text = (value: string) => value.trim() || null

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

/** Free text for the registry: title case, or null when empty */
const titled = (value: string) => titleCase(value) || null
const list = (values: string[]) => {
  const clean = [...new Set(values.map((v) => v.trim()).filter(Boolean))]
  return clean.length ? clean : null
}
/** "Teacher, Nurse" or one per line → ['Teacher', 'Nurse'] */
const splitList = (value: string, format: (item: string) => string = (item) => item) => list(value.split(/[\n,]/).map(format))
const toNumber = (value: string) => {
  const n = Number(value)
  return value.trim() && Number.isFinite(n) ? n : null
}

export function applicantFormToPayload(form: ApplicantFormData, location: ApplicantLocation): ApplicantPayload {
  const employed = form.employment === 'Employed' || form.employment === 'Self-Employed'
  const selfEmployed = form.employment === 'Self-Employed' || (form.employment === 'Employed' && form.employmentType === 'Self-employed')

  const education = form.education
    .filter((e) => e.school.trim() || e.course.trim())
    .map((e) => ({
      level: e.level.trim() || 'Education',
      school: titleCase(e.school),
      course: titleCase(e.course) || 'N/A',
      year_graduated: e.year_graduated.trim(),
      awards: titleCase(e.awards),
      undergraduate_level_reached: titleCase(e.undergraduate_level_reached),
    }))
  const trainings = form.trainings
    .filter((t) => t.course_training_title.trim())
    .map((t) => ({
      course_training_title: titleCase(t.course_training_title),
      duration: titleCase(t.duration),
      training_institution: titleCase(t.training_institution),
      skills_acquired: titleCase(t.skills_acquired),
      certificates_received: titleCase(t.certificates_received),
    }))
  const eligibilities = form.eligibilities
    .filter((e) => e.eligibility_title.trim())
    .map((e) => ({
      eligibility_title: titleCase(e.eligibility_title),
      rating: e.rating.trim(),
      date_of_examination: e.date_of_examination,
      place_of_examination: titleCase(e.place_of_examination),
    }))
  const work = form.work
    .filter((w) => w.company_name.trim() || w.position.trim())
    .map((w) => ({
      company_name: titleCase(w.company_name),
      address: titleCase(w.address),
      position: titleCase(w.position) || 'Staff',
      job_title: titleCase(w.position) || 'Staff',
      inclusive_dates: w.inclusive_dates.trim() || 'N/A',
      number_of_months: toNumber(w.number_of_months),
      monthly_salary: toNumber(w.monthly_salary),
      status_of_appointment: w.status_of_appointment || 'Permanent',
    }))
  const languages = form.languages
    .filter((l) => l.language.trim() && LANGUAGE_ABILITIES.some((a) => l[a]))
    .map((l) => ({ ...l, language: titleCase(l.language) }))

  return {
    first_name: titleCase(form.firstName),
    middle_name: titled(form.middleName),
    surname: titleCase(form.surname),
    suffix: text(form.suffix),
    date_of_birth: form.birthdate,
    sex: form.sex,
    civil_status: form.civilStatus,
    religion: form.religion === RELIGION_OTHERS ? titled(form.religionOther) : text(form.religion),
    height_ft: toNumber(form.heightFt),
    tin: text(form.tin),
    contact_numbers: list(form.contactNumbers.map(contactDigits)),
    email: text(form.email.toLowerCase()),
    address: {
      houseNumber: titleCase(form.houseNumber) || undefined,
      street: titleCase(form.street) || undefined,
      village: titleCase(form.village) || undefined,
      barangay: location.barangay,
      municipality: location.municipality,
      province: location.province,
      region: location.region,
    },
    // AGSURJOBS' check constraint allows only Employed / Unemployed; self-employment is the employment type
    employment_status: employed ? 'Employed' : 'Unemployed',
    employment_type: form.employment === 'Self-Employed' ? 'Self-employed' : form.employment === 'Employed' ? form.employmentType : null,
    unemployed_reason: form.employment === 'Unemployed' ? text(form.unemployedReason) : null,
    months_looking_for_work: form.employment === 'Unemployed' ? toNumber(form.monthsLookingForWork) : null,
    self_employed_type: selfEmployed ? titled(form.selfEmployedType) : null,
    is_4ps_beneficiary: form.is4ps,
    household_id_4ps: form.is4ps ? text(form.householdId4ps) : null,
    has_disability: form.hasDisability,
    disabilities: form.hasDisability ? list(form.disabilities) : null,
    disability_others: form.hasDisability ? titled(form.disabilityOthers) : null,
    is_ofw: form.isOfw,
    ofw_country: form.isOfw ? titled(form.ofwCountry) : null,
    is_former_ofw: form.isFormerOfw,
    former_ofw_country: form.isFormerOfw ? titled(form.formerOfwCountry) : null,
    former_ofw_return_date: form.isFormerOfw && form.formerOfwReturnDate ? form.formerOfwReturnDate : null,
    currently_in_school: form.currentlyInSchool,
    educational_background: education.length ? education : null,
    vocational_trainings: trainings.length ? trainings : null,
    eligibilities: eligibilities.length ? eligibilities : null,
    work_experiences: work.length ? work : null,
    language_proficiencies: languages.length ? languages : null,
    other_skills: list(form.skills),
    other_skills_specified: titled(form.otherSkills),
    preferred_occupations: splitList(form.preferredOccupations, titleCase),
    preferred_local_locations: splitList(form.preferredLocalLocations, titleCase),
    preferred_overseas_locations: splitList(form.preferredOverseasLocations, titleCase),
    job_type_preference: list(form.jobTypes),
    referred_programs: list(form.referredPrograms),
    documents_submitted: list(form.documentsSubmitted),
    assessed_by_name: titled(form.assessedBy),
    assessment_date: todayIso(),
  }
}

/** "Dela Cruz, Juan P. Jr." for the saved-this-visit list, as the registry stores it */
export function formatApplicantName(form: Pick<ApplicantFormData, 'surname' | 'firstName' | 'middleName' | 'suffix'>): string {
  const middle = form.middleName.trim() ? ` ${form.middleName.trim().charAt(0).toUpperCase()}.` : ''
  const suffix = form.suffix.trim() ? ` ${form.suffix.trim()}` : ''
  return `${titleCase(form.surname)}, ${titleCase(form.firstName)}${middle}${suffix}`
}
