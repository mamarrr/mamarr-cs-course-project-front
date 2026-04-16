import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import { propertyClient } from '@/api/property/propertyClient'
import type {
  ApiDashboardDto,
  PropertyProfileDto,
  UpdatePropertyProfileRequestDto,
} from '@/api/property/property.types'
import type { RouteContext } from '@/utils/routeContext'

export interface PropertyDashboardData {
  title: string
  sectionLabel: string
  widgets: string[]
  routeContext: RouteContext | null
}

export interface PropertyProfileData {
  propertyId: string | null
  propertySlug: string
  name: string
  addressLine: string
  city: string
  postalCode: string
  notes: string
  isActive: boolean
  routeContext: RouteContext | null
}

export interface UpdatePropertyProfileInput {
  name: string
  addressLine: string
  city: string
  postalCode: string
  notes: string
  isActive: boolean
}

interface PropertyWorkspaceState {
  isLoading: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  dashboard: PropertyDashboardData | null
  profile: PropertyProfileData | null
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

function toDashboard(input: ApiDashboardDto | null | undefined): PropertyDashboardData | null {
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

function toProfile(input: PropertyProfileDto | null | undefined): PropertyProfileData | null {
  if (!input) {
    return null
  }

  const propertySlug = toStringOrEmpty(input.propertySlug)
  const name = toStringOrEmpty(input.name)

  if (!propertySlug || !name) {
    return null
  }

  return {
    propertyId: typeof input.propertyId === 'string' ? input.propertyId : null,
    propertySlug,
    name,
    addressLine: toStringOrEmpty(input.addressLine),
    city: toStringOrEmpty(input.city),
    postalCode: toStringOrEmpty(input.postalCode),
    notes: toStringOrEmpty(input.notes),
    isActive: Boolean(input.isActive),
    routeContext: toRouteContext(input.routeContext),
  }
}

export const usePropertyWorkspaceStore = defineStore('propertyWorkspaceStore', {
  state: (): PropertyWorkspaceState => ({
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

    async loadDashboard(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
    ): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await propertyClient.getDashboard(companySlug, customerSlug, propertySlug)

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

    async loadProfile(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
    ): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await propertyClient.getProfile(companySlug, customerSlug, propertySlug)

        if (!result.ok) {
          this.pageError = result.error.message
          this.profile = null
          return false
        }

        this.profile = toProfile(result.data.profile)

        if (!this.profile) {
          this.pageError = 'Property profile response did not include a usable profile.'
          return false
        }

        return true
      } finally {
        this.isLoading = false
      }
    },

    async updateProfile(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
      input: UpdatePropertyProfileInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: UpdatePropertyProfileRequestDto = {
        name: input.name.trim(),
        addressLine: input.addressLine.trim(),
        city: input.city.trim(),
        postalCode: input.postalCode.trim(),
        notes: input.notes.trim() || null,
        isActive: input.isActive,
      }

      try {
        const result = await propertyClient.updateProfile(
          companySlug,
          customerSlug,
          propertySlug,
          payload,
        )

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

        const loaded = await this.loadProfile(companySlug, customerSlug, propertySlug)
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
      customerSlug: string,
      propertySlug: string,
      confirmationName: string,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      try {
        const result = await propertyClient.deleteProfile(companySlug, customerSlug, propertySlug, {
          confirmationName: confirmationName.trim(),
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
