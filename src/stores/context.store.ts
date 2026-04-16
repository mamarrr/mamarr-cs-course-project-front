import { defineStore } from 'pinia'
import type { ApiResult } from '@/api/common/result'
import { onboardingClient } from '@/api/onboarding/onboardingClient'
import type {
  OnboardingContextSummaryDto,
  OnboardingContextsResponseDto,
} from '@/api/onboarding/onboarding.types'
import { RouteNames } from '@/router/routeNames'
import type { RouteContext } from '@/utils/routeContext'
import type { RouteLocationRaw } from 'vue-router'

export interface OnboardingContext {
  contextType: string
  companySlug: string
  displayName: string
  isDefault: boolean
  routeContext: RouteContext
}

export interface ContextState {
  contexts: OnboardingContext[]
  selectedCompanySlug: string | null
  routeContext: RouteContext | null
  isLoading: boolean
  hasLoadedContexts: boolean
}

const SELECTED_COMPANY_STORAGE_KEY = 'aptcrm.context.selectedCompanySlug.v1'

function normalizeRouteContext(raw: OnboardingContextSummaryDto['routeContext']): RouteContext {
  return {
    companySlug:
      typeof raw?.companySlug === 'string' && raw.companySlug.length > 0
        ? raw.companySlug
        : undefined,
    customerSlug:
      typeof raw?.customerSlug === 'string' && raw.customerSlug.length > 0
        ? raw.customerSlug
        : undefined,
    propertySlug:
      typeof raw?.propertySlug === 'string' && raw.propertySlug.length > 0
        ? raw.propertySlug
        : undefined,
    unitSlug:
      typeof raw?.unitSlug === 'string' && raw.unitSlug.length > 0 ? raw.unitSlug : undefined,
    residentIdCode:
      typeof raw?.residentIdCode === 'string' && raw.residentIdCode.length > 0
        ? raw.residentIdCode
        : undefined,
  }
}

function normalizeContext(input: OnboardingContextSummaryDto): OnboardingContext | null {
  const companySlug =
    typeof input.routeContext?.companySlug === 'string' && input.routeContext.companySlug.length > 0
      ? input.routeContext.companySlug
      : null

  if (!companySlug) {
    return null
  }

  const contextType =
    typeof input.contextType === 'string' ? input.contextType : 'ManagementCompany'
  const displayName =
    typeof input.label === 'string' && input.label.trim().length > 0 ? input.label : companySlug

  return {
    contextType,
    companySlug,
    displayName,
    isDefault: Boolean(input.isDefault),
    routeContext: normalizeRouteContext(input.routeContext),
  }
}

function readSelectedCompanySlug(): string | null {
  try {
    const value = localStorage.getItem(SELECTED_COMPANY_STORAGE_KEY)
    return value && value.length > 0 ? value : null
  } catch {
    return null
  }
}

function persistSelectedCompanySlug(companySlug: string | null): void {
  try {
    if (!companySlug) {
      localStorage.removeItem(SELECTED_COMPANY_STORAGE_KEY)
      return
    }

    localStorage.setItem(SELECTED_COMPANY_STORAGE_KEY, companySlug)
  } catch {
    // ignore persistence errors
  }
}

export const useContextStore = defineStore('contextStore', {
  state: (): ContextState => ({
    contexts: [],
    selectedCompanySlug: readSelectedCompanySlug(),
    routeContext: null,
    isLoading: false,
    hasLoadedContexts: false,
  }),
  getters: {
    hasUsableManagementContext: (state): boolean => state.contexts.length > 0,
    selectedContext(state): OnboardingContext | null {
      if (!state.selectedCompanySlug) {
        return null
      }

      return state.contexts.find((item) => item.companySlug === state.selectedCompanySlug) ?? null
    },
  },
  actions: {
    setContexts(contexts: OnboardingContext[]): void {
      this.contexts = contexts
      this.hasLoadedContexts = true
      this.ensureSelectedCompanySlug()
    },

    setFromOnboardingSnapshot(snapshot: OnboardingContextsResponseDto | null | undefined): void {
      const rawContexts = Array.isArray(snapshot?.contexts) ? snapshot.contexts : []
      const contexts = rawContexts
        .map((entry) => normalizeContext(entry))
        .filter((entry): entry is OnboardingContext => entry !== null)

      this.setContexts(contexts)
    },

    selectContext(companySlug: string): void {
      if (!this.hasCompanySlug(companySlug)) {
        return
      }

      this.selectedCompanySlug = companySlug
      persistSelectedCompanySlug(companySlug)
    },

    syncRouteContext(routeContext: RouteContext): void {
      this.routeContext = routeContext
    },

    hasCompanySlug(companySlug: string): boolean {
      return this.contexts.some((item) => item.companySlug === companySlug)
    },

    resolveWorkspaceRoute(companySlug?: string | null): RouteLocationRaw {
      if (!this.hasUsableManagementContext) {
        return { name: RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY }
      }

      const preferredSlug =
        typeof companySlug === 'string' && companySlug.length > 0
          ? companySlug
          : this.selectedCompanySlug

      if (preferredSlug && this.hasCompanySlug(preferredSlug)) {
        this.selectedCompanySlug = preferredSlug
        persistSelectedCompanySlug(preferredSlug)

        return {
          name: RouteNames.MANAGEMENT_CUSTOMERS,
          params: { companySlug: preferredSlug },
        }
      }

      const defaultContext = this.contexts.find((context) => context.isDefault)
      const fallbackContext = this.contexts[0]
      const resolvedContext = defaultContext ?? fallbackContext

      if (resolvedContext) {
        this.selectedCompanySlug = resolvedContext.companySlug
        persistSelectedCompanySlug(resolvedContext.companySlug)

        return {
          name: RouteNames.MANAGEMENT_CUSTOMERS,
          params: { companySlug: resolvedContext.companySlug },
        }
      }

      return { name: RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY }
    },

    resolveInitialRoute(): RouteLocationRaw {
      if (!this.hasUsableManagementContext) {
        return { name: RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY }
      }

      return { name: RouteNames.ONBOARDING_CONTEXTS }
    },

    async loadContexts(): Promise<ApiResult<OnboardingContextsResponseDto>> {
      this.isLoading = true
      try {
        const result = await onboardingClient.getContexts()

        if (result.ok) {
          this.setFromOnboardingSnapshot(result.data)
        }

        return result
      } finally {
        this.isLoading = false
      }
    },

    clearContexts(): void {
      this.contexts = []
      this.selectedCompanySlug = null
      this.routeContext = null
      this.isLoading = false
      this.hasLoadedContexts = false
      persistSelectedCompanySlug(null)
    },

    ensureSelectedCompanySlug(): void {
      if (this.selectedCompanySlug && this.hasCompanySlug(this.selectedCompanySlug)) {
        persistSelectedCompanySlug(this.selectedCompanySlug)
        return
      }

      const defaultContext = this.contexts.find((context) => context.isDefault)
      const fallbackContext = this.contexts[0]
      const resolvedContext = defaultContext ?? fallbackContext

      this.selectedCompanySlug = resolvedContext?.companySlug ?? null
      persistSelectedCompanySlug(this.selectedCompanySlug)
    },
  },
})
