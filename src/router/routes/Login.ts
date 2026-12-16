import type { RouteRecordRaw } from 'vue-router'

import AuthLayout from '@/layouts/auth/AuthLayout.vue'
import LoginView from '@/pages/Login.vue'
import WalkInView from '@/pages/WalkIn.vue'

export const loginRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AuthLayout,
    children: [
      {
        path: '',
        redirect: '/login',
      },
      {
        path: 'login',
        name: 'login',
        component: LoginView,
        // Dark only, so the card reads over the darkened background photo.
        meta: { forceDark: true },
      },
      {
        // Public walk-in client form: no auth, open to signed-in users too. Submit only
        // (insert-only RPC public.submit_walk_in — SECURITY.md §4.2 exception).
        path: 'walk-in',
        name: 'walk-in',
        component: WalkInView,
        // Dark only, like login, so the card reads over the background photo.
        meta: { title: 'Walk-in Client Form', forceDark: true },
      },
      {
        // Public ANNEX D data entry for PESO staff: no auth, several encoders at once. Submit only
        // (insert-only RPC public.submit_annex_d_entry — SECURITY.md §4.3 exception, migration 20261126000100).
        path: 'data-entry',
        name: 'public-data-entry',
        component: () => import('@/pages/PublicDataEntry.vue'),
        meta: { title: 'TUPAD Data Entry', forceDark: true },
      },
      {
        // Public NSRP Form 1 entry for PESO staff: no auth, several encoders at once. Submit only, through the
        // `applicant-entry` Edge Function into the AGSURJOBS applicant registry (SECURITY.md §4 rule 4 exception).
        path: 'applicant-entry',
        name: 'public-applicant-entry',
        component: () => import('@/pages/PublicApplicantEntry.vue'),
        meta: { title: 'Jobseeker Registration', forceDark: true },
      },
    ],
  },
  // No public signup: accounts are created by admins. Unknown paths (e.g. /signup) go to /login,
  // which sends a signed-in user on to their dashboard.
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login',
  },
]