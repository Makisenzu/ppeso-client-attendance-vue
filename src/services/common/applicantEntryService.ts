import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from '@/services/supabase'
import type { ApplicantInsert } from '@/types/agsurjobs/applicantEntry'

/**
 * Public Applicant Entry (/applicant-entry). Sends one NSRP Form 1 to the `applicant-entry` Edge Function, which
 * adds it to the AGSURJOBS applicant registry through the AGSURJOBS API (the API key stays on the server).
 * Nothing is read back (RA 10173 — PRIVACY.md).
 */
export const applicantEntryService = {
  async submit(applicant: ApplicantInsert): Promise<void> {
    const { error } = await supabase.functions.invoke('applicant-entry', { body: { applicant } })
    if (!error) return
    // The function answers { error } with a message that is safe to show (validation, duplicate, unavailable).
    // Never log the payload: it holds the jobseeker's personal data.
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => null)
      if (body && typeof body.error === 'string') throw new Error(body.error)
    }
    throw new Error('Could not save the entry. Please try again.')
  },
}
