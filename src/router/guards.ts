import type { Router } from 'vue-router'
import { RouteNames } from '@/router/routeNames'
import { useAuthStore } from '@/stores/auth.store'
import { useContextStore } from '@/stores/context.store'

export function applyRouterGuards(router: Router): void {
  router.beforeEach((to) => {
    const authStore = useAuthStore()
    const contextStore = useContextStore()
    const requiresAuth = Boolean(to.meta.requiresAuth)
    const requiresGuest = Boolean(to.meta.requiresGuest)
    const isWorkspaceRoute = to.path.startsWith('/co/')
    const companySlug = typeof to.params.companySlug === 'string' ? to.params.companySlug : null

    if (requiresAuth && !authStore.isAuthenticated) {
      return {
        name: RouteNames.AUTH_LOGIN,
        query: { redirect: to.fullPath },
      }
    }

    if (requiresGuest && authStore.isAuthenticated) {
      return contextStore.resolveInitialRoute()
    }

    if (
      authStore.isAuthenticated &&
      requiresAuth &&
      !contextStore.hasLoadedContexts &&
      to.name !== RouteNames.ONBOARDING_CONTEXTS &&
      to.name !== RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY
    ) {
      return { name: RouteNames.ONBOARDING_CONTEXTS }
    }

    if (
      authStore.isAuthenticated &&
      requiresAuth &&
      contextStore.hasLoadedContexts &&
      !contextStore.hasUsableManagementContext &&
      to.name !== RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY
    ) {
      return { name: RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY }
    }

    if (
      authStore.isAuthenticated &&
      requiresAuth &&
      contextStore.hasLoadedContexts &&
      contextStore.hasUsableManagementContext &&
      to.name === RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY
    ) {
      return contextStore.resolveInitialRoute()
    }

    if (
      authStore.isAuthenticated &&
      requiresAuth &&
      to.name === RouteNames.ONBOARDING_CONTEXTS &&
      contextStore.hasLoadedContexts &&
      !contextStore.hasUsableManagementContext
    ) {
      return { name: RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY }
    }

    if (
      authStore.isAuthenticated &&
      requiresAuth &&
      isWorkspaceRoute &&
      (!companySlug || !contextStore.hasCompanySlug(companySlug))
    ) {
      return contextStore.resolveWorkspaceRoute()
    }

    if (authStore.isAuthenticated && requiresAuth && companySlug) {
      contextStore.selectContext(companySlug)
    }

    return true
  })
}
