<script setup lang="ts">
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DOCUMENT_OPTIONS, JOB_TYPE_OPTIONS, PROGRAM_OPTIONS } from '@/helpers/common/applicantEntryHelper'
import type { PublicApplicantEntryState } from '@/composables/common/usePublicApplicantEntry'

/** NSRP Form 1: job preference, programs, documents submitted and the assessor. */
const props = defineProps<{ state: PublicApplicantEntryState }>()

const { form, isChecked, toggleChoice } = props.state

/** Typed text shows in capitals (saved in title case: applicantFormToPayload) */
const inputClass = 'h-9 text-base uppercase placeholder:normal-case md:text-xs'
const textareaClass =
  'min-h-16 w-full rounded-md uppercase placeholder:normal-case border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-xs dark:bg-input/30'
const sectionClass = 'border-b border-border/60 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const checkClass = 'size-4 shrink-0 rounded border-input accent-primary'
</script>

<template>
  <section class="space-y-4">
    <h3 :class="sectionClass">Job Preference</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5 sm:col-span-2">
        <Label for="ae-occupations" class="text-xs font-medium">Preferred Occupations</Label>
        <textarea id="ae-occupations" v-model="form.preferredOccupations" placeholder="One per line or separated by commas" :class="textareaClass" />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-local" class="text-xs font-medium">Preferred Work Location (local)</Label>
        <textarea id="ae-local" v-model="form.preferredLocalLocations" placeholder="Cities / municipalities" :class="textareaClass" />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-overseas" class="text-xs font-medium">Preferred Work Location (overseas)</Label>
        <textarea id="ae-overseas" v-model="form.preferredOverseasLocations" placeholder="Countries" :class="textareaClass" />
      </div>
    </div>
    <div class="space-y-2">
      <p class="text-xs font-medium">Type of Work</p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <label v-for="option in JOB_TYPE_OPTIONS" :key="option" class="flex items-center gap-2 text-xs">
          <input type="checkbox" :class="checkClass" :checked="isChecked('jobTypes', option)" @change="toggleChoice('jobTypes', option)" />
          {{ option }}
        </label>
      </div>
    </div>
  </section>

  <section class="space-y-4">
    <h3 :class="sectionClass">For PESO Use</h3>
    <div class="space-y-2">
      <p class="text-xs font-medium">Referred to Programs</p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <label v-for="option in PROGRAM_OPTIONS" :key="option" class="flex items-center gap-2 text-xs">
          <input type="checkbox" :class="checkClass" :checked="isChecked('referredPrograms', option)" @change="toggleChoice('referredPrograms', option)" />
          {{ option }}
        </label>
      </div>
    </div>
    <div class="space-y-2">
      <p class="text-xs font-medium">Documents Submitted</p>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label v-for="option in DOCUMENT_OPTIONS" :key="option" class="flex items-center gap-2 text-xs">
          <input type="checkbox" :class="checkClass" :checked="isChecked('documentsSubmitted', option)" @change="toggleChoice('documentsSubmitted', option)" />
          {{ option }}
        </label>
      </div>
    </div>
    <div class="space-y-1.5 sm:max-w-sm">
      <Label for="ae-assessed-by" class="text-xs font-medium">Assessed / Encoded by</Label>
      <Input id="ae-assessed-by" v-model="form.assessedBy" :class="inputClass" />
    </div>
  </section>
</template>
