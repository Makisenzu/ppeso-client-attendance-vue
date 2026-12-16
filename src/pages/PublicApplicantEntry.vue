<script setup lang="ts">
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Save } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import NewEntryStepper from '@/components/agsurjobs/NewEntry/NewEntryStepper.vue'
import NewEntryPersonalStep from '@/components/agsurjobs/NewEntry/NewEntryPersonalStep.vue'
import NewEntryEmploymentStep from '@/components/agsurjobs/NewEntry/NewEntryEmploymentStep.vue'
import NewEntryEducationStep from '@/components/agsurjobs/NewEntry/NewEntryEducationStep.vue'
import NewEntryWorkStep from '@/components/agsurjobs/NewEntry/NewEntryWorkStep.vue'
import NewEntrySkillsStep from '@/components/agsurjobs/NewEntry/NewEntrySkillsStep.vue'
import NewEntryPreferencesStep from '@/components/agsurjobs/NewEntry/NewEntryPreferencesStep.vue'
import { usePublicApplicantEntry } from '@/composables/common/usePublicApplicantEntry'
import { provideApplicantNewEntryPage } from '@/composables/agsurjobs/applicantNewEntryPageContext'

const page = usePublicApplicantEntry()
// The step components (agsurjobs/NewEntry/*.vue) read and edit the same form
provideApplicantNewEntryPage(page)

const { isFormSubmitting, handleCancel, handleSubmit, steps, currentStep, nextStep, prevStep, savedThisSession, logos, backgroundImage } =
  page
</script>

<template>
  <!-- Always dark (route meta.forceDark), same backdrop as the login and data entry pages. -->
  <div class="w-full">
    <!-- ─── Background ─── -->
    <div class="pointer-events-none fixed inset-0 overflow-hidden bg-background" aria-hidden="true">
      <div class="absolute inset-0 bg-cover bg-center saturate-[0.85]" :style="{ backgroundImage: `url(${backgroundImage})` }" />
      <div class="absolute inset-0 bg-background/80" />
      <div class="absolute inset-0 bg-linear-to-t from-background via-background/70 to-background/30" />
    </div>

    <!--
      The AGSURJOBS New Applicant Entry form. Typed text shows in capitals (saved in title case: registryTextHelper);
      email, date and placeholder text keep their case.
    -->
    <div
      class="relative mx-auto flex w-full max-w-7xl flex-col gap-6 pb-16 [&_input:not([type=email]):not([type=date]):not([type=checkbox]):not([type=radio])]:uppercase [&_input::placeholder]:normal-case"
    >
      <!-- ─── Brand ─── -->
      <div class="flex items-center gap-3">
        <div class="flex -space-x-2">
          <img
            v-for="logo in logos"
            :key="logo.src"
            :src="logo.src"
            :alt="logo.alt"
            class="size-10 shrink-0 rounded-full object-cover ring-2 ring-background sm:size-11"
          />
        </div>
        <div class="min-w-0 leading-tight">
          <p class="truncate text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">Province of Agusan del Sur</p>
          <p class="truncate text-sm font-semibold text-foreground">Provincial PESO</p>
        </div>
      </div>

      <!-- ─── Header & Navigation ─── -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-1">
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Register New Jobseeker</h1>
          <p class="text-xs text-muted-foreground sm:text-sm">Saved to the AGSURJOBS applicant registry.</p>
        </div>

        <div class="flex items-center gap-2 self-start sm:self-auto">
          <Button variant="outline" size="sm" class="h-9 cursor-pointer text-xs shadow-xs" :disabled="isFormSubmitting" @click="handleCancel">
            Clear Form
          </Button>
          <Button size="sm" class="h-9 cursor-pointer gap-1.5 text-xs font-semibold shadow-xs" :disabled="isFormSubmitting" @click="handleSubmit">
            <Loader2 v-if="isFormSubmitting" class="h-4 w-4 animate-spin" />
            <Save v-else class="h-4 w-4" />
            <span>Save & Register</span>
          </Button>
        </div>
      </div>

      <!-- ─── Two-Column Form Layout with Vertical Stepper ─── -->
      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div class="space-y-4 lg:col-span-4 xl:col-span-3">
          <NewEntryStepper />

          <!-- ─── Saved this visit ─── -->
          <div v-if="savedThisSession.length > 0" class="rounded-xl border bg-card/60 p-3">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Saved from this device · {{ savedThisSession.length }}
            </p>
            <ul class="mt-2 max-h-48 space-y-1.5 overflow-y-auto text-xs">
              <li v-for="(name, i) in savedThisSession" :key="`${i}-${name}`" class="flex items-center gap-2 text-foreground">
                <CheckCircle2 class="size-3.5 shrink-0 text-primary" />
                <span class="truncate">{{ name }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- ─── Right Column: Active Form Step ─── -->
        <div class="space-y-6 lg:col-span-8 xl:col-span-9">
          <NewEntryPersonalStep />
          <NewEntryEmploymentStep />
          <NewEntryEducationStep />
          <NewEntryWorkStep />
          <NewEntrySkillsStep />
          <NewEntryPreferencesStep />

          <!-- ─── Bottom Navigation Actions Bar ─── -->
          <div class="flex items-center justify-between gap-3 pt-2">
            <Button variant="outline" class="h-9 cursor-pointer gap-1.5 text-xs" :disabled="currentStep === 1" @click="prevStep">
              <ArrowLeft class="h-3.5 w-3.5" />
              <span>Previous Step</span>
            </Button>

            <Button v-if="currentStep < steps.length" class="h-9 cursor-pointer gap-1.5 text-xs font-semibold shadow-xs" @click="nextStep">
              <span>Next Step</span>
              <ArrowRight class="h-3.5 w-3.5" />
            </Button>
            <Button
              v-else
              class="h-9 cursor-pointer gap-1.5 text-xs font-semibold shadow-xs"
              :disabled="isFormSubmitting"
              @click="handleSubmit"
            >
              <Loader2 v-if="isFormSubmitting" class="h-4 w-4 animate-spin" />
              <CheckCircle2 v-else class="h-4 w-4" />
              <span>Complete & Submit Registration</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
