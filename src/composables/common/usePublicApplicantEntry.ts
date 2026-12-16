import { ref } from 'vue'
import { useToastAlert } from '@/composables/common/useToastAlert'
import { LOGIN_LOGOS } from '@/composables/common/useLogin'
import { useApplicantNewEntry } from '@/composables/agsurjobs/useApplicantNewEntry'
import { getReferenceLists } from '@/composables/agsurjobs/useReferenceLists'
import { applicantEntryService } from '@/services/common/applicantEntryService'
import { formatSavedName, toListedNames, toRegistryCase } from '@/helpers/agsurjobs/registryTextHelper'
import dataEntryBackground from '@/assets/bg.png'

/**
 * Public Applicant Entry (/applicant-entry): PESO staff encode jobseekers' NSRP Form 1 without signing in, on a copy
 * of the AGSURJOBS New Applicant Entry form, into the AGSURJOBS applicant registry. Submit only: the page never reads
 * applicants back. After each save the form clears (the address area and the assessor stay for the next jobseeker).
 */
export function usePublicApplicantEntry() {
  const toast = useToastAlert()
  /** Names saved from this browser in this visit (newest first), so the encoder can see their progress. */
  const savedThisSession = ref<string[]>([])

  const form = useApplicantNewEntry({
    onSubmit: async (payload) => {
      const row = toRegistryCase(payload, toListedNames(await getReferenceLists()))
      await applicantEntryService.submit(row)
      const name = formatSavedName(row)
      savedThisSession.value = [name, ...savedThisSession.value].slice(0, 50)
      toast.success(`Saved ${name}.`)
    },
  })

  return {
    ...form,
    savedThisSession,
    logos: LOGIN_LOGOS,
    backgroundImage: dataEntryBackground,
  }
}
