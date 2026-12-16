/**
 * AGSURJOBS pick lists (core.religions, core.courses, core.eligibilities, core.skills), as the copied New
 * Applicant Entry uses them, read live through the applicant-entry Edge Function (GET).
 */
export type CourseLevel = 'tertiary' | 'graduate' | 'shs_strand' | 'techvoc'

export type EligibilityKind = 'eligibility' | 'license'

export interface ReligionRow {
  name: string
  requires_specify: boolean
  sort_order: number
}

export interface CourseRow {
  level: string
  name: string
  abbreviation: string | null
  field: string | null
  requires_specify: boolean
  sort_order: number
}

export interface EligibilityRow {
  kind: EligibilityKind | string
  name: string
  abbreviation: string | null
  issuer: string | null
  requires_specify: boolean
  sort_order: number
}

/** One skill of core.skills with its other wordings (core.skill_aliases) */
export interface SkillCatalogEntry {
  name: string
  category: string | null
  sort_order: number
  aliases: string[]
}

/** The applicant-entry Edge Function's GET answer */
export interface ReferenceLists {
  religions: ReligionRow[]
  courses: CourseRow[]
  eligibilities: EligibilityRow[]
  skills: SkillCatalogEntry[]
}

/** One choice in a ReferencePicker; `requiresSpecify` options ("Others") let the user type the value. */
export type ReferenceOption = {
  name: string
  abbreviation: string | null
  group: string | null
  requiresSpecify: boolean
}

/** Which course list an NSRP education level picks from; levels without courses are left out. */
export const COURSE_LEVEL_BY_EDUCATION_LEVEL: Record<string, CourseLevel> = {
  'Senior High School': 'shs_strand',
  'Technical-Vocational': 'techvoc',
  'College / Tertiary': 'tertiary',
  'Post-Graduate / Masteral': 'graduate',
}
