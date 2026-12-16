/**
 * The applicants.applicants row the AGSURJOBS New Applicant Entry builds (its types/peso/provincialPeso/applicantEntry.ts,
 * typed by hand here since this app has no AGSURJOBS database types).
 */
export interface ParsedAddress {
  houseNumber?: string
  street?: string
  village?: string
  barangay: string
  municipality: string
  province: string
  region?: string
}

export interface EducationalBackgroundItem {
  level?: string
  school?: string
  course?: string
  year_graduated?: string | number
  awards?: string
  undergraduate_level_reached?: string
}

export interface WorkExperienceItem {
  company_name?: string
  address?: string
  position?: string
  job_title?: string
  inclusive_dates?: string
  number_of_months?: string | number
  monthly_salary?: string | number
  status_of_appointment?: string
}

export interface VocationalTrainingItem {
  course_training_title?: string
  duration?: string
  training_institution?: string
  skills_acquired?: string
  certificates_received?: string
}

export interface EligibilityItem {
  eligibility_title?: string
  rating?: string | number
  date_of_examination?: string
  place_of_examination?: string
}

export interface LanguageProficiencyItem {
  language?: string
  read?: boolean
  write?: boolean
  speak?: boolean
  understand?: boolean
}

/** Work numbers as saved: a number, or null when left blank */
export interface SavedWorkNumbers {
  number_of_months: number | null
  monthly_salary: number | null
}

export interface ApplicantInsert {
  first_name: string
  middle_name: string | null
  surname: string
  suffix: string | null
  date_of_birth: string
  age: number | null
  sex: string | null
  civil_status: string | null
  religion: string | null
  height_ft: number | null
  tin: string | null
  contact_numbers: string[] | null
  email: string | null
  address: ParsedAddress
  employment_status: string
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
  educational_background: EducationalBackgroundItem[] | null
  work_experiences: (Omit<WorkExperienceItem, 'number_of_months' | 'monthly_salary'> & SavedWorkNumbers)[] | null
  vocational_trainings: VocationalTrainingItem[] | null
  eligibilities: EligibilityItem[] | null
  language_proficiencies: LanguageProficiencyItem[] | null
  other_skills: string[] | null
  other_skills_specified: string | null
  preferred_occupations: string[] | null
  preferred_local_locations: string[] | null
  preferred_overseas_locations: string[] | null
  job_type_preference: string[] | null
  referred_programs: string[] | null
  documents_submitted: string[] | null
  assessed_by_name: string | null
  assessment_date: string | null
}
