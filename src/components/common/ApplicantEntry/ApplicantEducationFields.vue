<script setup lang="ts">
import { Plus, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import SearchSelect from '@/components/common/SearchSelect.vue'
import { EDUCATION_LEVEL_OPTIONS } from '@/helpers/common/applicantEntryHelper'
import type { PublicApplicantEntryState } from '@/composables/common/usePublicApplicantEntry'

/** NSRP Form 1: education, technical / vocational trainings and eligibilities. */
const props = defineProps<{ state: PublicApplicantEntryState }>()

const { form, maxDate, addRow, removeRow } = props.state

/** Typed text shows in capitals (saved in title case: applicantFormToPayload) */
const inputClass = 'h-9 text-base uppercase placeholder:normal-case md:text-xs'
const sectionClass = 'border-b border-border/60 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const rowClass = 'relative space-y-3 rounded-lg border border-border/60 bg-background/40 p-3'
const checkClass = 'size-4 shrink-0 rounded border-input accent-primary'
</script>

<template>
  <!-- ─── Education ─── -->
  <section class="space-y-4">
    <h3 :class="sectionClass">Educational Background</h3>
    <label class="flex items-center gap-2 text-sm">
      <input v-model="form.currentlyInSchool" type="checkbox" :class="checkClass" />
      Currently in school
    </label>
    <div v-for="(item, index) in form.education" :key="index" :class="rowClass">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="space-y-1.5">
          <Label :for="`ae-edu-level-${index}`" class="text-xs font-medium">Level</Label>
          <SearchSelect :id="`ae-edu-level-${index}`" v-model="item.level" :options="EDUCATION_LEVEL_OPTIONS" :searchable="false" placeholder="Select level" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-edu-school-${index}`" class="text-xs font-medium">School</Label>
          <Input :id="`ae-edu-school-${index}`" v-model="item.school" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-edu-course-${index}`" class="text-xs font-medium">Course / Strand</Label>
          <Input :id="`ae-edu-course-${index}`" v-model="item.course" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-edu-year-${index}`" class="text-xs font-medium">Year Graduated</Label>
          <Input :id="`ae-edu-year-${index}`" v-model="item.year_graduated" inputmode="numeric" maxlength="4" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-edu-reached-${index}`" class="text-xs font-medium">Level Reached (if undergraduate)</Label>
          <Input :id="`ae-edu-reached-${index}`" v-model="item.undergraduate_level_reached" placeholder="e.g. 2nd Year" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-edu-awards-${index}`" class="text-xs font-medium">Awards</Label>
          <Input :id="`ae-edu-awards-${index}`" v-model="item.awards" :class="inputClass" />
        </div>
      </div>
      <Button type="button" variant="ghost" size="sm" class="h-7 px-2 text-xs text-destructive" @click="removeRow('education', index)">
        <Trash2 class="size-3.5" /> Remove
      </Button>
    </div>
    <Button type="button" variant="outline" size="sm" class="h-8 text-xs" @click="addRow('education')">
      <Plus class="size-3.5" /> Add school
    </Button>
  </section>

  <!-- ─── Technical / vocational trainings ─── -->
  <section class="space-y-4">
    <h3 :class="sectionClass">Technical / Vocational Training</h3>
    <div v-for="(item, index) in form.trainings" :key="index" :class="rowClass">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="space-y-1.5 sm:col-span-2">
          <Label :for="`ae-tr-title-${index}`" class="text-xs font-medium">Course / Training</Label>
          <Input :id="`ae-tr-title-${index}`" v-model="item.course_training_title" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-tr-inst-${index}`" class="text-xs font-medium">Training Institution</Label>
          <Input :id="`ae-tr-inst-${index}`" v-model="item.training_institution" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-tr-duration-${index}`" class="text-xs font-medium">Duration</Label>
          <Input :id="`ae-tr-duration-${index}`" v-model="item.duration" placeholder="e.g. 3 months" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-tr-skills-${index}`" class="text-xs font-medium">Skills Acquired</Label>
          <Input :id="`ae-tr-skills-${index}`" v-model="item.skills_acquired" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-tr-cert-${index}`" class="text-xs font-medium">Certificate Received</Label>
          <Input :id="`ae-tr-cert-${index}`" v-model="item.certificates_received" placeholder="e.g. NC II" :class="inputClass" />
        </div>
      </div>
      <Button type="button" variant="ghost" size="sm" class="h-7 px-2 text-xs text-destructive" @click="removeRow('trainings', index)">
        <Trash2 class="size-3.5" /> Remove
      </Button>
    </div>
    <Button type="button" variant="outline" size="sm" class="h-8 text-xs" @click="addRow('trainings')">
      <Plus class="size-3.5" /> Add training
    </Button>
  </section>

  <!-- ─── Eligibility / professional license ─── -->
  <section class="space-y-4">
    <h3 :class="sectionClass">Eligibility / Professional License</h3>
    <div v-for="(item, index) in form.eligibilities" :key="index" :class="rowClass">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="space-y-1.5 sm:col-span-2">
          <Label :for="`ae-el-title-${index}`" class="text-xs font-medium">Eligibility / License</Label>
          <Input :id="`ae-el-title-${index}`" v-model="item.eligibility_title" placeholder="e.g. Civil Service Professional" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-el-rating-${index}`" class="text-xs font-medium">Rating</Label>
          <Input :id="`ae-el-rating-${index}`" v-model="item.rating" :class="inputClass" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`ae-el-date-${index}`" class="text-xs font-medium">Date of Examination</Label>
          <Input :id="`ae-el-date-${index}`" v-model="item.date_of_examination" type="date" :max="maxDate" :class="inputClass" />
        </div>
        <div class="space-y-1.5 sm:col-span-2">
          <Label :for="`ae-el-place-${index}`" class="text-xs font-medium">Place of Examination</Label>
          <Input :id="`ae-el-place-${index}`" v-model="item.place_of_examination" :class="inputClass" />
        </div>
      </div>
      <Button type="button" variant="ghost" size="sm" class="h-7 px-2 text-xs text-destructive" @click="removeRow('eligibilities', index)">
        <Trash2 class="size-3.5" /> Remove
      </Button>
    </div>
    <Button type="button" variant="outline" size="sm" class="h-8 text-xs" @click="addRow('eligibilities')">
      <Plus class="size-3.5" /> Add eligibility
    </Button>
  </section>
</template>
