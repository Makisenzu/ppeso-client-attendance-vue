import { computed, type Component } from 'vue'
import { useRoute } from 'vue-router'
import { ClipboardCheck, ClipboardList, FingerprintPattern } from '@lucide/vue'
import { useSidebarUser } from '@/composables/common/useSidebarUser'
import { useCloseSidebarOnNavigate } from '@/composables/common/useCloseSidebarOnNavigate'
import { SUPERVISOR_EVALUATION_ONLY } from '@/router/routes/Supervisor/supervisor'

export interface SidebarNavItem {
  title: string
  to: { name: string }
  icon: Component
}

export function useSupervisorSidebar() {
  const route = useRoute()
  const sidebarUser = useSidebarUser()
  useCloseSidebarOnNavigate()

  const allOperationsItems: SidebarNavItem[] = [
    { title: 'Team Attendance', to: { name: 'supervisor-attendance' }, icon: FingerprintPattern },
    { title: 'Accom. Reports', to: { name: 'supervisor-accomplishments' }, icon: ClipboardList },
    { title: 'Evaluation', to: { name: 'supervisor-evaluation' }, icon: ClipboardCheck },
  ]
  // TEMPORARY: only Evaluation while SUPERVISOR_EVALUATION_ONLY is on (the other routes aren't registered)
  const operationsItems = SUPERVISOR_EVALUATION_ONLY
    ? allOperationsItems.filter((item) => item.to.name === 'supervisor-evaluation')
    : allOperationsItems
  const showDashboard = !SUPERVISOR_EVALUATION_ONLY

  const isDashboard = computed(() => route.name === 'supervisor-dashboard')

  /** Highlights the current Operations item (a GIP's reports / evaluation count as their list). */
  const isNavItemActive = (item: SidebarNavItem) =>
    route.name === item.to.name ||
    (item.to.name === 'supervisor-accomplishments' && route.name === 'supervisor-accomplishment-member') ||
    (item.to.name === 'supervisor-evaluation' && route.name === 'supervisor-evaluation-form')

  return {
    ...sidebarUser,
    operationsItems,
    showDashboard,
    isDashboard,
    isNavItemActive,
    accountRoute: { name: 'supervisor-account' },
  }
}
