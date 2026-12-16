/**
 * The date rules the AGSURJOBS New Applicant Entry uses (its helpers/common/dateRuleHelper.ts), without date-fns.
 * Values are ISO days (yyyy-MM-dd); "today" is the device's calendar day, as the date input highlights it.
 */

/** Oldest age a date of birth may give */
export const MAX_BIRTHDATE_AGE = 100

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

const pad = (n: number) => String(n).padStart(2, '0')
const isoOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Today as yyyy-MM-dd */
export const todayIso = (): string => isoOf(new Date())

/** The day `years` years ago, as yyyy-MM-dd */
export const yearsAgoIso = (years: number): string => {
  const d = new Date()
  d.setFullYear(d.getFullYear() - years)
  return isoOf(d)
}

/** The yyyy-MM-dd day of a date or datetime-local value; '' when it isn't one */
export function toIsoDay(value?: string | null): string {
  const day = value?.trim().slice(0, 10) ?? ''
  return ISO_DAY.test(day) && !Number.isNaN(Date.parse(day)) ? day : ''
}

/** True for a day after today (blank / invalid → false, leave those to the required check) */
export const isFutureDay = (value?: string | null): boolean => {
  const day = toIsoDay(value)
  return !!day && day > todayIso()
}

/** A date of birth that is neither in the future nor older than MAX_BIRTHDATE_AGE; null when fine */
export function birthdateIssue(value?: string | null): string | null {
  const day = toIsoDay(value)
  if (!day) return null
  if (day > todayIso()) return 'Date of birth cannot be in the future.'
  if (day < yearsAgoIso(MAX_BIRTHDATE_AGE)) return `Enter a date of birth within the last ${MAX_BIRTHDATE_AGE} years.`
  return null
}
