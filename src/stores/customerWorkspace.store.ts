import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import { customerClient } from '@/api/customer/customerClient'
import type {
  ApiDashboardDto,
  CustomerProfileDto,
  UpdateCustomerProfileRequestDto,
} from '@/api/customer/customer.types'
import type { RouteContext } from '@/utils/routeContext'

export interface CustomerDashboardData {
  title: string
  sectionLabel: string
  widgets: string[]
  routeContext: RouteContext | null
}

export interface CustomerProfileData {
  customerId: string | null
  customerSlug: string
  name: string
  registryCode: string
  billingEmail: string
  billingAddress: string
  phone: string
  isActive: boolean
  routeContext: RouteContext | null
}

export interface UpdateCustomerProfileInput {
  name: string
  registryCode: string
  billingEmail: string
  billingAddress: string
  phone: string
  isActive: boolean
}

interface CustomerWorkspaceState {
  isLoading: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  dashboard: CustomerDashboardData | null
  profile: CustomerProfileData | null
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

function toDashboard(input: ApiDashboardDto | null | undefined): CustomerDashboardData | null {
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

function toProfile(input: CustomerProfileDto | null | undefined): CustomerProfileData | null {
  if (!input) {
    return null
  }

  const customerSlug = toStringOrEmpty(input.customerSlug)
  const name = toStringOrEmpty(input.name)

  if (!customerSlug || !name) {
    return null
  }

  return {
    customerId: typeof input.customerId === 'string' ? input.customerId : null,
    customerSlug,
    name,
    registryCode: toStringOrEmpty(input.registryCode),
    billingEmail: toStringOrEmpty(input.billingEmail),
    billingAddress: toStringOrEmpty(input.billingAddress),
    phone: toStringOrEmpty(input.phone),
    isActive: Boolean(input.isActive),
    routeContext: toRouteContext(input.routeContext),
  }
}

export const useCustomerWorkspaceStore = defineStore('customerWorkspaceStore', {
  state: (): CustomerWorkspaceState => ({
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

    async loadDashboard(companySlug: string, customerSlug: string): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await customerClient.getDashboard(companySlug, customerSlug)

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

    async loadProfile(companySlug: string, customerSlug: string): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await customerClient.getProfile(companySlug, customerSlug)

        if (!result.ok) {
          this.pageError = result.error.message
          this.profile = null
          return false
        }

        this.profile = toProfile(result.data.profile)

        if (!this.profile) {
          this.pageError = 'Customer profile response did not include a usable profile.'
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
      input: UpdateCustomerProfileInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: UpdateCustomerProfileRequestDto = {
        name: input.name.trim(),
        registryCode: input.registryCode.trim(),
        billingEmail: input.billingEmail.trim() || null,
        billingAddress: input.billingAddress.trim() || null,
        phone: input.phone.trim() || null,
        isActive: input.isActive,
      }

      try {
        const result = await customerClient.updateProfile(companySlug, customerSlug, payload)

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

        const loaded = await this.loadProfile(companySlug, customerSlug)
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
      confirmationName: string,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      try {
        const result = await customerClient.deleteProfile(companySlug, customerSlug, {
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
