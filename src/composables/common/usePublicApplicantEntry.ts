import { computed, onMounted, ref } from 'vue'
import { usePsgc } from '@/composables/common/usePsgc'
import { useToastAlert } from '@/composables/common/useToastAlert'
import { LOGIN_LOGOS } from '@/composables/common/useLogin'
import { applicantEntryService } from '@/services/common/applicantEntryService'
import { computeAge, todayIso } from '@/helpers/common/dataEntryHelper'
import { groupContactNumber } from '@/helpers/common/contactNumberHelper'
import {
  applicantFormToPayload,
  emptyApplicantForm,
  emptyEducation,
  emptyEligibility,
  emptyLanguage,
  emptyTraining,
  emptyWork,
  formatApplicantName,
  validateApplicantForm,
} from '@/helpers/common/applicantEntryHelper'
import dataEntryBackground from '@/assets/bg.png'
import type { ApplicantFormData, ApplicantFormErrors, ApplicantLocation } from '@/types/common/applicantEntry'
import type { SearchSelectOption } from '@/types/common/searchSelect'

const DEFAULT_REGION = 'Region XIII (Caraga)'
const DEFAULT_PROVINCE = 'Agusan del Sur'

type RowList = 'education' | 'trainings' | 'eligibilities' | 'work' | 'languages'
type ChoiceList = 'disabilities' | 'skills' | 'jobTypes' | 'referredPrograms' | 'documentsSubmitted'

const EMPTY_ROW: Record<RowList, () => ApplicantFormData[RowList][number]> = {
  education: emptyEducation,
  trainings: emptyTraining,
  eligibilities: emptyEligibility,
  work: emptyWork,
  languages: () => emptyLanguage(),
}

/**
 * Public Applicant Entry (/applicant-entry): PESO staff encode jobseekers' NSRP Form 1 without signing in, several at
 * the same time, into the AGSURJOBS applicant registry. Submit only: the page never reads applicants back. After each
 * save the form clears but keeps the address area and the assessor, since a batch is usually one barangay.
 */
export function usePublicApplicantEntry() {
  const toast = useToastAlert()
  const {
    provinces,
    cities,
    barangays,
    selectedRegion,
    selectedProvince,
    selectedCity,
    selectedBarangay,
    isLoadingProvinces,
    isLoadingCities,
    isLoadingBarangays,
    initialize: initPsgc,
  } = usePsgc()

  const form = ref<ApplicantFormData>(emptyApplicantForm())
  const errors = ref<ApplicantFormErrors>({})
  const isSubmitting = ref(false)
  const errorMessage = ref('')
  /** Names saved from this browser in this visit (newest first), so the encoder can see their progress. */
  const savedThisSession = ref<string[]>([])

  const maxDate = todayIso()
  const age = computed(() => computeAge(form.value.birthdate))

  // ─── Address (PSGC) ───
  const toOptions = (items: { code: string; name: string }[]): SearchSelectOption[] =>
    items.map((item) => ({ value: item.code, label: item.name }))
  const provinceOptions = computed(() => toOptions(provinces.value))
  const cityOptions = computed(() => toOptions(cities.value))
  const barangayOptions = computed(() => toOptions(barangays.value))

  const codeOf = <T extends { code: string }>(selected: { value: T | null }, items: { value: T[] }) =>
    computed({
      get: () => selected.value?.code ?? '',
      set: (code: string) => {
        selected.value = items.value.find((item) => item.code === code) ?? null
      },
    })
  const provinceCode = codeOf(selectedProvince, provinces)
  const cityCode = codeOf(selectedCity, cities)
  const barangayCode = codeOf(selectedBarangay, barangays)

  const currentLocation = (): ApplicantLocation | null => {
    if (!selectedProvince.value || !selectedCity.value || !selectedBarangay.value) return null
    return {
      region: selectedRegion.value?.name ?? DEFAULT_REGION,
      province: selectedProvince.value.name,
      municipality: selectedCity.value.name,
      barangay: selectedBarangay.value.name,
    }
  }

  // ─── Contact numbers: shown 0912-345-6789, kept as typed until saved ───
  const setContactNumber = (index: number, value: string) => {
    form.value.contactNumbers[index] = groupContactNumber(value, '-')
  }
  const addContactNumber = () => {
    if (form.value.contactNumbers.length < 3) form.value.contactNumbers.push('')
  }
  const removeContactNumber = (index: number) => {
    form.value.contactNumbers.splice(index, 1)
    if (!form.value.contactNumbers.length) form.value.contactNumbers.push('')
  }

  // ─── Repeating rows (education, trainings, eligibilities, work, languages) ───
  const addRow = (list: RowList) => {
    ;(form.value[list] as unknown[]).push(EMPTY_ROW[list]())
  }
  const removeRow = (list: RowList, index: number) => {
    form.value[list].splice(index, 1)
  }

  // ─── Tick lists (disabilities, skills, job types, programs, documents) ───
  const isChecked = (list: ChoiceList, value: string) => form.value[list].includes(value)
  const toggleChoice = (list: ChoiceList, value: string) => {
    const values = form.value[list]
    const index = values.indexOf(value)
    if (index >= 0) values.splice(index, 1)
    else values.push(value)
  }

  /** Clears the form. `keepArea` keeps the address area, village and assessor for the next jobseeker. */
  const reset = (keepArea: boolean) => {
    errors.value = {}
    errorMessage.value = ''
    if (keepArea) {
      const kept = form.value
      form.value = { ...emptyApplicantForm(), village: kept.village, assessedBy: kept.assessedBy }
      return
    }
    form.value = emptyApplicantForm()
    selectedCity.value = null
    selectedBarangay.value = null
    void initPsgc(DEFAULT_REGION, DEFAULT_PROVINCE)
  }

  const handleSubmit = async () => {
    if (isSubmitting.value) return
    const location = currentLocation()
    errors.value = validateApplicantForm(form.value, location)
    if (Object.keys(errors.value).length > 0 || !location) return

    isSubmitting.value = true
    errorMessage.value = ''
    try {
      await applicantEntryService.submit(applicantFormToPayload(form.value, location))
      const name = formatApplicantName(form.value)
      savedThisSession.value = [name, ...savedThisSession.value].slice(0, 50)
      toast.success(`Saved ${name}.`)
      reset(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : 'Could not save the entry. Please try again.'
    } finally {
      isSubmitting.value = false
    }
  }

  onMounted(() => reset(false))

  return {
    form,
    errors,
    age,
    maxDate,
    provinceOptions,
    cityOptions,
    barangayOptions,
    provinceCode,
    cityCode,
    barangayCode,
    selectedProvince,
    selectedCity,
    isLoadingProvinces,
    isLoadingCities,
    isLoadingBarangays,
    setContactNumber,
    addContactNumber,
    removeContactNumber,
    addRow,
    removeRow,
    isChecked,
    toggleChoice,
    handleSubmit,
    clearAll: () => reset(false),
    isSubmitting,
    errorMessage,
    savedThisSession,
    logos: LOGIN_LOGOS,
    backgroundImage: dataEntryBackground,
  }
}

export type PublicApplicantEntryState = ReturnType<typeof usePublicApplicantEntry>
