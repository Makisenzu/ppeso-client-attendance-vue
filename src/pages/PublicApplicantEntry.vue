<script setup lang="ts">
import { AlertCircle, Check, CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import ApplicantPersonalFields from '@/components/common/ApplicantEntry/ApplicantPersonalFields.vue'
import ApplicantAddressFields from '@/components/common/ApplicantEntry/ApplicantAddressFields.vue'
import ApplicantEmploymentFields from '@/components/common/ApplicantEntry/ApplicantEmploymentFields.vue'
import ApplicantEducationFields from '@/components/common/ApplicantEntry/ApplicantEducationFields.vue'
import ApplicantExperienceFields from '@/components/common/ApplicantEntry/ApplicantExperienceFields.vue'
import ApplicantPreferenceFields from '@/components/common/ApplicantEntry/ApplicantPreferenceFields.vue'
import { usePublicApplicantEntry } from '@/composables/common/usePublicApplicantEntry'

const state = usePublicApplicantEntry()
const {
  steps,
  step,
  furthestStep,
  currentStep,
  isFirstStep,
  isLastStep,
  goBack,
  goToStep,
  errors,
  handleSubmit,
  isSubmitting,
  errorMessage,
  savedThisSession,
  clearAll,
  logos,
  backgroundImage,
} = state
</script>

<template>
  <!-- Always dark (route meta.forceDark), same backdrop as the login and data entry pages. -->
  <div class="flex w-full justify-center">
    <!-- ─── Background ─── -->
    <div class="pointer-events-none fixed inset-0 overflow-hidden bg-background" aria-hidden="true">
      <div class="absolute inset-0 bg-cover bg-center saturate-[0.85]" :style="{ backgroundImage: `url(${backgroundImage})` }" />
      <div class="absolute inset-0 bg-background/70" />
      <div class="absolute inset-0 bg-linear-to-t from-background via-background/60 to-background/20" />
    </div>

    <div class="relative w-full max-w-3xl">
      <!-- Frosted card (no overflow-hidden: it would clip the SearchSelect popups) -->
      <div class="w-full rounded-2xl border border-foreground/10 bg-card/70 p-5 shadow-2xl shadow-background/60 backdrop-blur-xl sm:p-8">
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

        <div class="mt-7">
          <h1 class="text-2xl font-semibold tracking-tight">Jobseeker Registration</h1>
          <p class="mt-1 text-sm text-muted-foreground">NSRP Form 1, saved to the AGSURJOBS applicant registry.</p>
        </div>

        <!-- ─── Stepper ─── -->
        <nav class="mt-6" aria-label="Form steps">
          <ol class="hidden items-center gap-1 sm:flex">
            <li v-for="(item, index) in steps" :key="item.key" class="flex flex-1 items-center gap-1 last:flex-none">
              <button
                type="button"
                class="flex items-center gap-2 rounded-md px-1 py-1 text-xs transition-colors disabled:cursor-default"
                :class="index === step ? 'font-semibold text-foreground' : index <= furthestStep ? 'text-foreground/80 hover:text-foreground' : 'text-muted-foreground'"
                :disabled="index > furthestStep"
                :aria-current="index === step ? 'step' : undefined"
                @click="goToStep(index)"
              >
                <span
                  class="flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px]"
                  :class="index === step ? 'border-primary bg-primary text-primary-foreground' : index < furthestStep || (index < step) ? 'border-primary text-primary' : 'border-border'"
                >
                  <Check v-if="index < step" class="size-3.5" />
                  <template v-else>{{ index + 1 }}</template>
                </span>
                <span class="whitespace-nowrap">{{ item.title }}</span>
              </button>
              <span v-if="index < steps.length - 1" class="h-px flex-1 bg-border" :class="index < step && 'bg-primary/60'" />
            </li>
          </ol>
          <!-- Phones: one line and a bar instead of six labels -->
          <div class="sm:hidden">
            <p class="text-xs text-muted-foreground">
              Step {{ step + 1 }} of {{ steps.length }} · <span class="font-semibold text-foreground">{{ currentStep.title }}</span>
            </p>
            <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
              <div class="h-full rounded-full bg-primary transition-all" :style="{ width: `${((step + 1) / steps.length) * 100}%` }" />
            </div>
          </div>
        </nav>

        <form class="mt-6 space-y-8" novalidate @submit.prevent="handleSubmit">
          <div
            v-if="errorMessage"
            class="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle class="mt-0.5 size-4 shrink-0" />
            <span>{{ errorMessage }}</span>
          </div>
          <div
            v-else-if="Object.keys(errors).length > 0"
            class="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle class="size-4 shrink-0" />
            <span>Check the highlighted fields.</span>
          </div>

          <ApplicantPersonalFields v-if="currentStep.key === 'personal'" :state="state" />
          <ApplicantAddressFields v-else-if="currentStep.key === 'address'" :state="state" />
          <ApplicantEmploymentFields v-else-if="currentStep.key === 'employment'" :state="state" />
          <ApplicantEducationFields v-else-if="currentStep.key === 'education'" :state="state" />
          <ApplicantExperienceFields v-else-if="currentStep.key === 'experience'" :state="state" />
          <ApplicantPreferenceFields v-else :state="state" />

          <!-- ─── Actions ─── -->
          <div class="flex flex-col-reverse gap-2 border-t border-border/60 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="ghost" class="w-full sm:w-auto" :disabled="isSubmitting" @click="clearAll">Clear all</Button>
              <Button v-if="!isFirstStep" type="button" variant="outline" class="w-full sm:w-auto" :disabled="isSubmitting" @click="goBack">
                <ChevronLeft class="size-4" /> Back
              </Button>
            </div>
            <Button type="submit" class="w-full sm:w-auto sm:min-w-36" :disabled="isSubmitting">
              <template v-if="isLastStep">
                <Loader2 v-if="isSubmitting" class="size-4 animate-spin" />
                {{ isSubmitting ? 'Saving...' : 'Save jobseeker' }}
              </template>
              <template v-else>Next <ChevronRight class="size-4" /></template>
            </Button>
          </div>
          <p v-if="isLastStep" class="-mt-6 text-center text-[11px] text-muted-foreground sm:text-right">The address and encoder stay filled for the next entry.</p>
        </form>

        <!-- ─── Saved this visit ─── -->
        <div v-if="savedThisSession.length > 0" class="mt-8 border-t border-border pt-5">
          <p class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Saved from this device · {{ savedThisSession.length }}</p>
          <ul class="mt-3 max-h-48 space-y-1.5 overflow-y-auto text-sm">
            <li v-for="(name, i) in savedThisSession" :key="`${i}-${name}`" class="flex items-center gap-2 text-foreground">
              <CheckCircle2 class="size-3.5 shrink-0 text-primary" />
              <span class="truncate">{{ name }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
