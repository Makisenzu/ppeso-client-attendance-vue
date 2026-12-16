<script setup lang="ts">
import { Plus, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import SearchSelect from '@/components/common/SearchSelect.vue'
import { APPLICANT_CIVIL_STATUS_OPTIONS, APPLICANT_SEX_OPTIONS, SUFFIX_OPTIONS } from '@/helpers/common/applicantEntryHelper'
import type { PublicApplicantEntryState } from '@/composables/common/usePublicApplicantEntry'

/** NSRP Form 1, I. Personal Information and address. State from `usePublicApplicantEntry()`. */
const props = defineProps<{ state: PublicApplicantEntryState }>()

const {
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
} = props.state

const inputClass = 'h-9 text-base md:text-xs'
const invalidClass = 'border-destructive focus-visible:ring-destructive'
const sectionClass = 'border-b border-border/60 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground'
</script>

<template>
  <section class="space-y-4">
    <h3 :class="sectionClass">Personal Information</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Label for="ae-surname" class="text-xs font-medium">Surname <span class="text-destructive">*</span></Label>
        <Input id="ae-surname" v-model="form.surname" :class="[inputClass, errors.surname && invalidClass]" />
        <p v-if="errors.surname" class="text-[11px] text-destructive">{{ errors.surname }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="ae-first" class="text-xs font-medium">First Name <span class="text-destructive">*</span></Label>
        <Input id="ae-first" v-model="form.firstName" :class="[inputClass, errors.firstName && invalidClass]" />
        <p v-if="errors.firstName" class="text-[11px] text-destructive">{{ errors.firstName }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="ae-middle" class="text-xs font-medium">Middle Name</Label>
        <Input id="ae-middle" v-model="form.middleName" :class="inputClass" />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-suffix" class="text-xs font-medium">Suffix</Label>
        <SearchSelect id="ae-suffix" v-model="form.suffix" :options="SUFFIX_OPTIONS" :searchable="false" placeholder="None" />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-birthdate" class="flex items-center justify-between text-xs font-medium">
          <span>Date of Birth <span class="text-destructive">*</span></span>
          <span v-if="age !== null" class="text-[11px] font-normal text-muted-foreground">{{ age }} years old</span>
        </Label>
        <Input id="ae-birthdate" v-model="form.birthdate" type="date" :max="maxDate" :class="[inputClass, errors.birthdate && invalidClass]" />
        <p v-if="errors.birthdate" class="text-[11px] text-destructive">{{ errors.birthdate }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="ae-sex" class="text-xs font-medium">Sex <span class="text-destructive">*</span></Label>
        <SearchSelect id="ae-sex" v-model="form.sex" :options="APPLICANT_SEX_OPTIONS" :searchable="false" placeholder="Select sex" :invalid="!!errors.sex" />
        <p v-if="errors.sex" class="text-[11px] text-destructive">{{ errors.sex }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="ae-civil" class="text-xs font-medium">Civil Status <span class="text-destructive">*</span></Label>
        <SearchSelect
          id="ae-civil"
          v-model="form.civilStatus"
          :options="APPLICANT_CIVIL_STATUS_OPTIONS"
          :searchable="false"
          placeholder="Select civil status"
          :invalid="!!errors.civilStatus"
        />
        <p v-if="errors.civilStatus" class="text-[11px] text-destructive">{{ errors.civilStatus }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="ae-religion" class="text-xs font-medium">Religion</Label>
        <Input id="ae-religion" v-model="form.religion" :class="inputClass" />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-height" class="text-xs font-medium">Height (ft)</Label>
        <Input id="ae-height" v-model="form.heightFt" type="number" min="0" step="0.01" placeholder="e.g. 5.4" :class="inputClass" />
      </div>
      <div class="space-y-1.5">
        <Label for="ae-tin" class="text-xs font-medium">TIN</Label>
        <Input id="ae-tin" v-model="form.tin" :class="inputClass" />
      </div>
      <div class="space-y-1.5 sm:col-span-2">
        <Label for="ae-email" class="text-xs font-medium">Email</Label>
        <Input id="ae-email" v-model="form.email" type="email" :class="[inputClass, errors.email && invalidClass]" />
        <p v-if="errors.email" class="text-[11px] text-destructive">{{ errors.email }}</p>
      </div>
      <div class="space-y-1.5 sm:col-span-2">
        <Label for="ae-contact-0" class="text-xs font-medium">Contact Numbers</Label>
        <div class="space-y-2">
          <div v-for="(number, index) in form.contactNumbers" :key="index" class="flex gap-2">
            <Input
              :id="`ae-contact-${index}`"
              :model-value="number"
              inputmode="numeric"
              placeholder="0912-345-6789"
              :class="[inputClass, errors.contactNumbers && invalidClass]"
              @update:model-value="setContactNumber(index, String($event))"
            />
            <Button
              v-if="form.contactNumbers.length > 1"
              type="button"
              variant="ghost"
              size="icon"
              class="size-9 shrink-0"
              aria-label="Remove contact number"
              @click="removeContactNumber(index)"
            >
              <X class="size-4" />
            </Button>
          </div>
        </div>
        <p v-if="errors.contactNumbers" class="text-[11px] text-destructive">{{ errors.contactNumbers }}</p>
        <Button v-if="form.contactNumbers.length < 3" type="button" variant="ghost" size="sm" class="h-7 px-2 text-xs" @click="addContactNumber">
          <Plus class="size-3.5" /> Add number
        </Button>
      </div>
    </div>
  </section>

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
