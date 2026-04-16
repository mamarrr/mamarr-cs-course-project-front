import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import { residentClient } from '@/api/resident/residentClient'
import type {
  ApiDashboardDto,
  ResidentProfileDto,
  UpdateResidentProfileRequestDto,
} from '@/api/resident/resident.types'
import type { RouteContext } from '@/utils/routeContext'

export interface ResidentDashboardData {
  title: string
  sectionLabel: string
  widgets: string[]
  routeContext: RouteContext | null
}

export interface ResidentProfileData {
  residentId: string | null
  residentIdCode: string
  firstName: string
  lastName: string
  preferredLanguage: string
  isActive: boolean
  routeContext: RouteContext | null
}

export interface UpdateResidentProfileInput {
  firstName: string
  lastName: string
  idCode: string
  preferredLanguage: string
  isActive: boolean
}

interface ResidentWorkspaceState {
  isLoading: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  dashboard: ResidentDashboardData | null
  profile: ResidentProfileData | null
}

function toStringOrEmpty(value: string | null | undefined): string {
  return typeof value === 'string' ? value : ''
}

function toRouteContext(input: ApiDashboardDto['routeContext']): RouteContext | null {
  if (!input) {
    return null
  }

  return {
    companySlug: toStringOrEmpty(input.companySlug) || undefined,
    customerSlug: toStringOrEmpty(input.customerSlug) || undefined,
    propertySlug: toStringOrEmpty(input.propertySlug) || undefined,
    unitSlug: toStringOrEmpty(input.unitSlug) || undefined,
    residentIdCode: toStringOrEmpty(input.residentIdCode) || undefined,
  }
}

function toDashboard(input: ApiDashboardDto | null | undefined): ResidentDashboardData | null {
  if (!input) {
    return null
  }

  return {
    title: toStringOrEmpty(input.title),
    sectionLabel: toStringOrEmpty(input.sectionLabel),
    widgets: Array.isArray(input.widgets)
      ? input.widgets.filter((entry): entry is string => typeof entry === 'string')
      : [],
    routeContext: toRouteContext(input.routeContext),
  }
}

function toProfile(input: ResidentProfileDto | null | undefined): ResidentProfileData | null {
  if (!input) {
    return null
  }

  const residentIdCode = toStringOrEmpty(input.residentIdCode)
  const firstName = toStringOrEmpty(input.firstName)
  const lastName = toStringOrEmpty(input.lastName)

  if (!residentIdCode || !firstName || !lastName) {
    return null
  }

  return {
    residentId: typeof input.residentId === 'string' ? input.residentId : null,
    residentIdCode,
    firstName,
    lastName,
    preferredLanguage: toStringOrEmpty(input.preferredLanguage),
    isActive: Boolean(input.isActive),
    routeContext: toRouteContext(input.routeContext),
  }
}

export const useResidentWorkspaceStore = defineStore('residentWorkspaceStore', {
  state: (): ResidentWorkspaceState => ({
    isLoading: false,
    submitPending: false,
    pageError: null,
    fieldErrors: {},
    dashboard: null,
    profile: null,
  }),
  actions: {
    clearPageError(): void {
      this.pageError = null
    },

    resetSubmitState(): void {
      this.submitPending = false
      this.fieldErrors = {}
      this.pageError = null
    },

    async loadDashboard(companySlug: string, residentIdCode: string): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await residentClient.getDashboard(companySlug, residentIdCode)

        if (!result.ok) {
          this.pageError = result.error.message
          this.dashboard = null
          return false
        }

        this.dashboard = toDashboard(result.data.dashboard)
        return this.dashboard !== null
      } finally {
        this.isLoading = false
      }
    },

    async loadProfile(companySlug: string, residentIdCode: string): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await residentClient.getProfile(companySlug, residentIdCode)

        if (!result.ok) {
          this.pageError = result.error.message
          this.profile = null
          return false
        }

        this.profile = toProfile(result.data.profile)
        if (!this.profile) {
          this.pageError = 'Resident profile response did not include a usable profile.'
          return false
        }

        return true
      } finally {
        this.isLoading = false
      }
    },

    async updateProfile(
      companySlug: string,
      residentIdCode: string,
      input: UpdateResidentProfileInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: UpdateResidentProfileRequestDto = {
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        idCode: input.idCode.trim(),
        preferredLanguage: input.preferredLanguage.trim() || null,
        isActive: input.isActive,
      }

      try {
        const result = await residentClient.updateProfile(companySlug, residentIdCode, payload)

        if (!result.ok) {
          this.fieldErrors = result.error.fieldErrors
          this.pageError = result.error.message
          return false
        }

        const updated = toProfile(result.data.profile)
        if (updated) {
          this.profile = updated
          return true
        }

        const loaded = await this.loadProfile(companySlug, residentIdCode)
        if (!loaded && !this.pageError) {
          this.pageError = 'Profile was updated but reload failed.'
        }

        return loaded
      } finally {
        this.submitPending = false
      }
    },

    async deleteProfile(
      companySlug: string,
      residentIdCode: string,
      confirmationIdCode: string,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      try {
        const result = await residentClient.deleteProfile(companySlug, residentIdCode, {
          confirmationIdCode: confirmationIdCode.trim(),
        })

        if (!result.ok) {
          this.fieldErrors = result.error.fieldErrors
          this.pageError = result.error.message
          return false
        }

        this.profile = null
        this.dashboard = null
        return true
      } finally {
        this.submitPending = false
      }
    },
  },
})
