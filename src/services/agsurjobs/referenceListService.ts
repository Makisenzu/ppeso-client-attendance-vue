import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from '@/services/supabase'
import type { ReferenceLists } from '@/types/agsurjobs/referenceList'

/**
 * The entry form's pick lists, live from the AGSURJOBS tables (core.religions, core.courses, core.eligibilities,
 * core.skills, core.skill_aliases), through the `applicant-entry` Edge Function's GET (it holds the API key).
 */
export const referenceListService = {
  async fetchLists(): Promise<ReferenceLists> {
    const { data, error } = await supabase.functions.invoke<ReferenceLists>('applicant-entry', { method: 'GET' })
    if (!error && data) return data
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => null)
      if (body && typeof body.error === 'string') throw new Error(body.error)
    }
    throw new Error('Could not load the AGSURJOBS lists.')
  },
}
