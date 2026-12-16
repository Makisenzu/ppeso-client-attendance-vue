import { computed, onMounted, ref, shallowRef } from 'vue'
import { useToastAlert } from '@/composables/common/useToastAlert'
import { referenceListService } from '@/services/agsurjobs/referenceListService'
import {
  getCourseLevel,
  toCourseOptions,
  toEligibilityTitleOptions,
  toReligionOptions,
} from '@/helpers/agsurjobs/referenceListHelper'
import type { CourseLevel, ReferenceLists, ReferenceOption } from '@/types/agsurjobs/referenceList'

const EMPTY: ReferenceLists = { religions: [], courses: [], eligibilities: [], skills: [] }

/** Loaded once per visit, live from AGSURJOBS */
const lists = shallowRef<ReferenceLists>(EMPTY)
const isLoading = ref(false)
let loading: Promise<boolean> | null = null

/** Loads the lists once; true when they came back. A failure is retried on the next call. */
function loadReferenceLists(): Promise<boolean> {
  loading ??= (async () => {
    isLoading.value = true
    try {
      lists.value = await referenceListService.fetchLists()
      return true
    } catch {
      loading = null
      return false
    } finally {
      isLoading.value = false
    }
  })()
  return loading
}

/** The lists as loaded (skill search, and matching typed values to their listed spelling on save) */
export async function getReferenceLists(): Promise<ReferenceLists> {
  await loadReferenceLists()
  return lists.value
}

/**
 * Religion, course, training and eligibility choices for ReferencePicker, live from the AGSURJOBS tables. Same API as
 * AGSURJOBS' useReferenceLists. If they can't be loaded the pickers still offer "Others", so typing a value works.
 */
export function useReferenceLists() {
  const toast = useToastAlert()

  onMounted(async () => {
    if (!(await loadReferenceLists())) toast.error('Could not load the AGSURJOBS lists. Pick "Others" to type a value.')
  })

  const religionOptions = computed(() => toReligionOptions(lists.value.religions))

  const coursesByLevel = computed(() => {
    const levels: CourseLevel[] = ['tertiary', 'graduate', 'shs_strand', 'techvoc']
    return Object.fromEntries(levels.map((level) => [level, toCourseOptions(lists.value.courses, level)])) as Record<
      CourseLevel,
      ReferenceOption[]
    >
  })

  /** Course choices for an NSRP education level; null when the level has no courses (e.g. Elementary). */
  const getCourseOptions = (educationLevel?: string | null): ReferenceOption[] | null => {
    const level = getCourseLevel(educationLevel)
    return level ? coursesByLevel.value[level] : null
  }

  const trainingOptions = computed(() => coursesByLevel.value.techvoc)
  const eligibilityTitleOptions = computed(() => toEligibilityTitleOptions(lists.value.eligibilities))

  return {
    religionOptions,
    getCourseOptions,
    trainingOptions,
    eligibilityTitleOptions,
    isLoadingReferenceLists: isLoading,
  }
}
