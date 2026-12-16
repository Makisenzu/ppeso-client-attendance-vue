/**
 * Public Applicant Entry (/applicant-entry): one jobseeker's NSRP Form 1, sent to the AGSURJOBS applicant registry
 * (applicants.applicants) through the `applicant-entry` Edge Function. The shapes below are the ones AGSURJOBS stores,
 * so its registry screens read these rows like their own.
 */

export type EmploymentChoice = 'Employed' | 'Self-Employed' | 'Unemployed'

export interface EducationItem {
  level: string
  school: string
  course: string
  year_graduated: string
  awards: string
  undergraduate_level_reached: string
}

export interface VocationalTrainingItem {
  course_training_title: string
  duration: string
  training_institution: string
  skills_acquired: string
  certificates_received: string
}

export interface EligibilityItem {
  eligibility_title: string
  rating: string
  date_of_examination: string
  place_of_examination: string
}

export interface WorkExperienceItem {
  company_name: string
  address: string
  position: string
  inclusive_dates: string
  number_of_months: string
  monthly_salary: string
  status_of_appointment: string
}

export interface LanguageItem {
  language: string
  read: boolean
  write: boolean
  speak: boolean
  understand: boolean
}

/** Everything the form holds; text inputs stay strings until `applicantFormToPayload`. */
export interface ApplicantFormData {
  surname: string
  firstName: string
  middleName: string
  suffix: string
  birthdate: string
  sex: string
  civilStatus: string
  /** A RELIGION_OPTIONS name; 'Others' means religionOther holds what was typed */
  religion: string
  religionOther: string
  heightFt: string
  tin: string
  contactNumbers: string[]
  email: string
  houseNumber: string
  street: string
  village: string

  employment: EmploymentChoice | ''
  employmentType: 'Wage employed' | 'Self-employed'
  selfEmployedType: string
  unemployedReason: string
  monthsLookingForWork: string

  is4ps: boolean
  householdId4ps: string
  hasDisability: boolean
  disabilities: string[]
  disabilityOthers: string
  isOfw: boolean
  ofwCountry: string
  isFormerOfw: boolean
  formerOfwCountry: string
  formerOfwReturnDate: string

  currentlyInSchool: boolean
  education: EducationItem[]
  trainings: VocationalTrainingItem[]
  eligibilities: EligibilityItem[]
  work: WorkExperienceItem[]
  languages: LanguageItem[]
  skills: string[]
  otherSkills: string

  preferredOccupations: string
  preferredLocalLocations: string
  preferredOverseasLocations: string
  jobTypes: string[]
  referredPrograms: string[]
  documentsSubmitted: string[]
  assessedBy: string
}

export type ApplicantFormErrors = Partial<Record<'surname' | 'firstName' | 'birthdate' | 'sex' | 'civilStatus' | 'employment' | 'email' | 'location' | 'contactNumbers', string>>

export interface ApplicantLocation {
  region: string
  province: string
  municipality: string
  barangay: string
}

/** The applicants.applicants row the Edge Function inserts (AGSURJOBS column names). */
export interface ApplicantPayload {
  first_name: string
  middle_name: string | null
  surname: string
  suffix: string | null
  date_of_birth: string
  sex: string
  civil_status: string
  religion: string | null
  height_ft: number | null
  tin: string | null
  contact_numbers: string[] | null
  email: string | null
  address: {
    houseNumber?: string
    street?: string
    village?: string
    barangay: string
    municipality: string
    province: string
    region: string
  }
  employment_status: 'Employed' | 'Unemployed'
  employment_type: string | null
  unemployed_reason: string | null
  months_looking_for_work: number | null
  self_employed_type: string | null
  is_4ps_beneficiary: boolean
  household_id_4ps: string | null
  has_disability: boolean
  disabilities: string[] | null
  disability_others: string | null
  is_ofw: boolean
  ofw_country: string | null
  is_former_ofw: boolean
  former_ofw_country: string | null
  former_ofw_return_date: string | null
  currently_in_school: boolean
  educational_background: (Omit<EducationItem, 'year_graduated'> & { year_graduated: string })[] | null
  vocational_trainings: VocationalTrainingItem[] | null
  eligibilities: EligibilityItem[] | null
  work_experiences: (Omit<WorkExperienceItem, 'number_of_months' | 'monthly_salary'> & {
    job_title: string
    number_of_months: number | null
    monthly_salary: number | null
  })[] | null
  language_proficiencies: LanguageItem[] | null
  other_skills: string[] | null
  other_skills_specified: string | null
  preferred_occupations: string[] | null
  preferred_local_locations: string[] | null
  preferred_overseas_locations: string[] | null
  job_type_preference: string[] | null
  referred_programs: string[] | null
  documents_submitted: string[] | null
  assessed_by_name: string | null
  assessment_date: string
}
