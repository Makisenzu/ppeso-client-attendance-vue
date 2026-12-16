<script setup lang="ts">
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import SearchSelect from '@/components/common/SearchSelect.vue'
import type { PublicApplicantEntryState } from '@/composables/common/usePublicApplicantEntry'

/** NSRP Form 1: present address (PSGC pickers plus the street lines). */
const props = defineProps<{ state: PublicApplicantEntryState }>()

const {
  form,
  errors,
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
} = props.state

/** Typed text shows in capitals (saved in title case: applicantFormToPayload) */
const inputClass = 'h-9 text-base uppercase placeholder:normal-case md:text-xs'
const sectionClass = 'border-b border-border/60 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground'
</script>

<template>
  <section class="space-y-4">
    <h3 :class="sectionClass">Present Address</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Label for="ae-province" class="flex items-center justify-between text-xs font-medium">
          <span>Province <span class="text-destructive">*</span></span>
          <span v-if="isLoadingProvinces" class="animate-pulse text-[10px] text-muted-foreground">Loading...</span>
        </Label>
        <SearchSelect
          id="ae-province"
          v-model="provinceCode"
          :options="provinceOptions"
          :disabled="isLoadingProvinces"
          placeholder="Select province"
          search-placeholder="Search province..."
          :invalid="!!errors.location && !selectedProvince"
        />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-city" class="flex items-center justify-between text-xs font-medium">
          <span>City / Municipality <span class="text-destructive">*</span></span>
          <span v-if="isLoadingCities" class="animate-pulse text-[10px] text-muted-foreground">Loading...</span>
        </Label>
        <SearchSelect
          id="ae-city"
          v-model="cityCode"
          :options="cityOptions"
          :disabled="!selectedProvince || isLoadingCities"
          :placeholder="selectedProvince ? 'Select city / municipality' : 'Select province first'"
          search-placeholder="Search city / municipality..."
          :invalid="!!errors.location && !selectedCity"
        />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-barangay" class="flex items-center justify-between text-xs font-medium">
          <span>Barangay <span class="text-destructive">*</span></span>
          <span v-if="isLoadingBarangays" class="animate-pulse text-[10px] text-muted-foreground">Loading...</span>
        </Label>
        <SearchSelect
          id="ae-barangay"
          v-model="barangayCode"
          :options="barangayOptions"
          :disabled="!selectedCity || isLoadingBarangays"
          :placeholder="selectedCity ? 'Select barangay' : 'Select city / municipality first'"
          search-placeholder="Search barangay..."
          :invalid="!!errors.location && !barangayCode"
        />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-village" class="text-xs font-medium">Subdivision / Village / Purok</Label>
        <Input id="ae-village" v-model="form.village" :class="inputClass" />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-house" class="text-xs font-medium">House No.</Label>
        <Input id="ae-house" v-model="form.houseNumber" :class="inputClass" />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-street" class="text-xs font-medium">Street</Label>
        <Input id="ae-street" v-model="form.street" :class="inputClass" />
      </div>
    </div>
    <p v-if="errors.location" class="text-[11px] text-destructive">{{ errors.location }}</p>
  </section>
</template>
