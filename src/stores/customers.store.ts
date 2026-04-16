import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import { managementClient } from '@/api/management/managementClient'
import type {
  CreateManagementCustomerRequestDto,
  ManagementCustomerSummaryDto,
} from '@/api/management/management.types'
import type { RouteContext } from '@/utils/routeContext'

export interface CustomerListItem {
  customerId: string | null
  slug: string
  name: string
  registryCode: string
  billingEmail: string
  billingAddress: string
  phone: string
  routeContext: RouteContext | null
}

export interface CreateCustomerInput {
  name: string
  registryCode: string
  billingEmail: string
  billingAddress: string
  phone: string
}

interface CustomersState {
  isLoading: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  items: CustomerListItem[]
}

function toStringOrEmpty(value: string | null | undefined): string {
  return typeof value === 'string' ? value : ''
}

function toRouteContext(input: ManagementCustomerSummaryDto['routeContext']): RouteContext | null {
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

function toCustomerListItem(input: ManagementCustomerSummaryDto): CustomerListItem | null {
  const slug = toStringOrEmpty(input.customerSlug)
  const name = toStringOrEmpty(input.name)

  if (!slug || !name) {
    return null
  }

  return {
    customerId: typeof input.customerId === 'string' ? input.customerId : null,
    slug,
    name,
    registryCode: toStringOrEmpty(input.registryCode),
    billingEmail: toStringOrEmpty(input.billingEmail),
    billingAddress: toStringOrEmpty(input.billingAddress),
    phone: toStringOrEmpty(input.phone),
    routeContext: toRouteContext(input.routeContext),
  }
}

export const useCustomersStore = defineStore('customersStore', {
  state: (): CustomersState => ({
    isLoading: false,
    submitPending: false,
    pageError: null,
    fieldErrors: {},
    items: [],
  }),
  actions: {
    clearPageError(): void {
      this.pageError = null
    },

    resetCreateState(): void {
      this.submitPending = false
      this.fieldErrors = {}
      this.pageError = null
    },

    async loadCustomers(companySlug: string): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await managementClient.getCustomers(companySlug)

        if (!result.ok) {
          this.pageError = result.error.message
          this.items = []
          return false
        }

        const source = Array.isArray(result.data.customers) ? result.data.customers : []
        this.items = source
          .map((entry) => toCustomerListItem(entry))
          .filter((entry): entry is CustomerListItem => entry !== null)
        return true
      } finally {
        this.isLoading = false
      }
    },

    async createCustomer(companySlug: string, input: CreateCustomerInput): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: CreateManagementCustomerRequestDto = {
        name: input.name.trim(),
        registryCode: input.registryCode.trim(),
        billingEmail: input.billingEmail.trim() || null,
        billingAddress: input.billingAddress.trim() || null,
        phone: input.phone.trim() || null,
      }

      try {
        const createResult = await managementClient.createCustomer(companySlug, payload)

        if (!createResult.ok) {
          this.fieldErrors = createResult.error.fieldErrors
          this.pageError = createResult.error.message
          return false
        }

        const loaded = await this.loadCustomers(companySlug)
        if (!loaded && !this.pageError) {
          this.pageError = 'Customer was created but list refresh failed.'
        }

        return true
      } finally {
        this.submitPending = false
      }
    },
  },
})
