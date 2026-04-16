import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import { customerClient } from '@/api/customer/customerClient'
import type {
  CreateCustomerPropertyRequestDto,
  CustomerPropertySummaryDto,
  LookupOptionDto,
} from '@/api/customer/customer.types'
import type { RouteContext } from '@/utils/routeContext'

export interface CustomerPropertyListItem {
  propertyId: string | null
  slug: string
  name: string
  addressLine: string
  city: string
  postalCode: string
  propertyTypeId: string
  propertyTypeCode: string
  propertyTypeLabel: string
  notes: string
  isActive: boolean
  routeContext: RouteContext | null
}

export interface PropertyTypeOption {
  id: string
  code: string
  label: string
}

export interface CreateCustomerPropertyInput {
  name: string
  addressLine: string
  city: string
  postalCode: string
  propertyTypeId: string
  notes: string
  isActive: boolean
}

interface CustomerPropertiesState {
  isLoading: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  items: CustomerPropertyListItem[]
  propertyTypeOptions: PropertyTypeOption[]
}

function toStringOrEmpty(value: string | null | undefined): string {
  return typeof value === 'string' ? value : ''
}

function toRouteContext(input: CustomerPropertySummaryDto['routeContext']): RouteContext | null {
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

function toPropertyTypeOption(input: LookupOptionDto): PropertyTypeOption | null {
  const id = toStringOrEmpty(input.id)
  const label = toStringOrEmpty(input.label)

  if (!id || !label) {
    return null
  }

  return {
    id,
    code: toStringOrEmpty(input.code),
    label,
  }
}

function toPropertyListItem(input: CustomerPropertySummaryDto): CustomerPropertyListItem | null {
  const slug = toStringOrEmpty(input.propertySlug)
  const name = toStringOrEmpty(input.propertyName)

  if (!slug || !name) {
    return null
  }

  return {
    propertyId: typeof input.propertyId === 'string' ? input.propertyId : null,
    slug,
    name,
    addressLine: toStringOrEmpty(input.addressLine),
    city: toStringOrEmpty(input.city),
    postalCode: toStringOrEmpty(input.postalCode),
    propertyTypeId: toStringOrEmpty(input.propertyTypeId),
    propertyTypeCode: toStringOrEmpty(input.propertyTypeCode),
    propertyTypeLabel: toStringOrEmpty(input.propertyTypeLabel),
    notes: '',
    isActive: Boolean(input.isActive),
    routeContext: toRouteContext(input.routeContext),
  }
}

export const useCustomerPropertiesStore = defineStore('customerPropertiesStore', {
  state: (): CustomerPropertiesState => ({
    isLoading: false,
    submitPending: false,
    pageError: null,
    fieldErrors: {},
    items: [],
    propertyTypeOptions: [],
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

    async loadProperties(companySlug: string, customerSlug: string): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await customerClient.getProperties(companySlug, customerSlug)

        if (!result.ok) {
          this.pageError = result.error.message
          this.items = []
          this.propertyTypeOptions = []
          return false
        }

        const properties = Array.isArray(result.data.properties) ? result.data.properties : []
        const options = Array.isArray(result.data.propertyTypeOptions)
          ? result.data.propertyTypeOptions
          : []

        this.items = properties
          .map((entry) => toPropertyListItem(entry))
          .filter((entry): entry is CustomerPropertyListItem => entry !== null)

        this.propertyTypeOptions = options
          .map((entry) => toPropertyTypeOption(entry))
          .filter((entry): entry is PropertyTypeOption => entry !== null)

        return true
      } finally {
        this.isLoading = false
      }
    },

    async createProperty(
      companySlug: string,
      customerSlug: string,
      input: CreateCustomerPropertyInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: CreateCustomerPropertyRequestDto = {
        name: input.name.trim(),
        addressLine: input.addressLine.trim(),
        city: input.city.trim(),
        postalCode: input.postalCode.trim(),
        propertyTypeId: input.propertyTypeId.trim(),
        notes: input.notes.trim() || null,
        isActive: input.isActive,
      }

      try {
        const createResult = await customerClient.createProperty(companySlug, customerSlug, payload)

        if (!createResult.ok) {
          this.fieldErrors = createResult.error.fieldErrors
          this.pageError = createResult.error.message
          return false
        }

        const loaded = await this.loadProperties(companySlug, customerSlug)
        if (!loaded && !this.pageError) {
          this.pageError = 'Property was created but list refresh failed.'
        }

        return true
      } finally {
        this.submitPending = false
      }
    },
  },
})
