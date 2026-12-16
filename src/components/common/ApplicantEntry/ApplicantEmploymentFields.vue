<script setup lang="ts">
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import SearchSelect from '@/components/common/SearchSelect.vue'
import {
  DISABILITY_OPTIONS,
  EMPLOYMENT_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  UNEMPLOYED_REASON_OPTIONS,
} from '@/helpers/common/applicantEntryHelper'
import type { PublicApplicantEntryState } from '@/composables/common/usePublicApplicantEntry'

/** NSRP Form 1: employment status and the special categories (4Ps, PWD, OFW). */
const props = defineProps<{ state: PublicApplicantEntryState }>()

const { form, errors, maxDate, isChecked, toggleChoice } = props.state

/** Typed text shows in capitals (saved in title case: applicantFormToPayload) */
const inputClass = 'h-9 text-base uppercase placeholder:normal-case md:text-xs'
const sectionClass = 'border-b border-border/60 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const checkClass = 'size-4 shrink-0 rounded border-input accent-primary'
</script>

<template>
  <section class="space-y-4">
    <h3 :class="sectionClass">Employment Status</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Label for="ae-employment" class="text-xs font-medium">Employment Status <span class="text-destructive">*</span></Label>
        <SearchSelect
          id="ae-employment"
          v-model="form.employment"
          :options="EMPLOYMENT_OPTIONS"
          :searchable="false"
          placeholder="Select status"
          :invalid="!!errors.employment"
        />
        <p v-if="errors.employment" class="text-[11px] text-destructive">{{ errors.employment }}</p>
      </div>

      <div v-if="form.employment === 'Employed'" class="space-y-1.5">
        <Label for="ae-employment-type" class="text-xs font-medium">Type of Employment</Label>
        <SearchSelect id="ae-employment-type" v-model="form.employmentType" :options="EMPLOYMENT_TYPE_OPTIONS" :searchable="false" />
      </div>
      <div
        v-if="form.employment === 'Self-Employed' || (form.employment === 'Employed' && form.employmentType === 'Self-employed')"
        class="space-y-1.5"
      >
        <Label for="ae-self-employed" class="text-xs font-medium">Self-employed as</Label>
        <Input id="ae-self-employed" v-model="form.selfEmployedType" placeholder="e.g. Vendor, Farmer" :class="inputClass" />
      </div>

      <template v-if="form.employment === 'Unemployed'">
        <div class="space-y-1.5">
          <Label for="ae-unemployed-reason" class="text-xs font-medium">Reason</Label>
          <SearchSelect id="ae-unemployed-reason" v-model="form.unemployedReason" :options="UNEMPLOYED_REASON_OPTIONS" :searchable="false" placeholder="Select reason" />
        </div>
        <div class="space-y-1.5">
          <Label for="ae-months-looking" class="text-xs font-medium">Months Looking for Work</Label>
          <Input id="ae-months-looking" v-model="form.monthsLookingForWork" type="number" min="0" :class="inputClass" />
        </div>
      </template>
    </div>
  </section>

  <section class="space-y-4">
    <h3 :class="sectionClass">Special Categories</h3>
    <div class="space-y-4">
      <div class="space-y-2">
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.is4ps" type="checkbox" :class="checkClass" />
          4Ps beneficiary
        </label>
        <Input v-if="form.is4ps" v-model="form.householdId4ps" placeholder="Household ID No." aria-label="4Ps Household ID No." :class="[inputClass, 'sm:max-w-xs']" />
      </div>

      <div class="space-y-2">
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.hasDisability" type="checkbox" :class="checkClass" />
          Person with disability (PWD)
        </label>
        <div v-if="form.hasDisability" class="space-y-2 pl-6">
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label v-for="option in DISABILITY_OPTIONS" :key="option" class="flex items-center gap-2 text-xs">
              <input type="checkbox" :class="checkClass" :checked="isChecked('disabilities', option)" @change="toggleChoice('disabilities', option)" />
              {{ option }}
            </label>
          </div>
          <Input v-model="form.disabilityOthers" placeholder="Others (please specify)" aria-label="Other disability" :class="[inputClass, 'sm:max-w-sm']" />
        </div>
      </div>

      <div class="space-y-2">
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.isOfw" type="checkbox" :class="checkClass" />
          OFW
        </label>
        <Input v-if="form.isOfw" v-model="form.ofwCountry" placeholder="Country" aria-label="OFW country" :class="[inputClass, 'sm:max-w-xs']" />
      </div>

      <div class="space-y-2">
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.isFormerOfw" type="checkbox" :class="checkClass" />
          Former OFW
        </label>
        <div v-if="form.isFormerOfw" class="grid grid-cols-1 gap-2 sm:max-w-md sm:grid-cols-2">
          <Input v-model="form.formerOfwCountry" placeholder="Latest country" aria-label="Former OFW latest country" :class="inputClass" />
          <div class="space-y-1">
            <Input v-model="form.formerOfwReturnDate" type="date" :max="maxDate" aria-label="Return to the Philippines" :class="inputClass" />
            <p class="text-[11px] text-muted-foreground">Return to the Philippines</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
