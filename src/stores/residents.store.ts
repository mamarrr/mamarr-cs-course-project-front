import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import { managementClient } from '@/api/management/managementClient'
import type {
  CreateManagementResidentRequestDto,
  ManagementResidentSummaryDto,
} from '@/api/management/management.types'
import type { RouteContext } from '@/utils/routeContext'

export interface ResidentListItem {
  residentId: string | null
  residentIdCode: string
  fullName: string
  firstName: string
  lastName: string
  preferredLanguage: string
  isActive: boolean
  routeContext: RouteContext | null
}

export interface CreateResidentInput {
  firstName: string
  lastName: string
  idCode: string
  preferredLanguage: string
}

interface ResidentsState {
  isLoading: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  items: ResidentListItem[]
}

function toStringOrEmpty(value: string | null | undefined): string {
  return typeof value === 'string' ? value : ''
}

function toRouteContext(input: ManagementResidentSummaryDto['routeContext']): RouteContext | null {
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

function toResidentListItem(input: ManagementResidentSummaryDto): ResidentListItem | null {
  const residentIdCode = toStringOrEmpty(input.idCode)
  const fullName = toStringOrEmpty(input.fullName)

  if (!residentIdCode || !fullName) {
    return null
  }

  return {
    residentId: typeof input.residentId === 'string' ? input.residentId : null,
    residentIdCode,
    fullName,
    firstName: toStringOrEmpty(input.firstName),
    lastName: toStringOrEmpty(input.lastName),
    preferredLanguage: toStringOrEmpty(input.preferredLanguage),
    isActive: Boolean(input.isActive),
    routeContext: toRouteContext(input.routeContext),
  }
}

export const useResidentsStore = defineStore('residentsStore', {
  state: (): ResidentsState => ({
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

    async loadResidents(companySlug: string): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await managementClient.getResidents(companySlug)

        if (!result.ok) {
          this.pageError = result.error.message
          this.items = []
          return false
        }

        const source = Array.isArray(result.data.residents) ? result.data.residents : []
        this.items = source
          .map((entry) => toResidentListItem(entry))
          .filter((entry): entry is ResidentListItem => entry !== null)
        return true
      } finally {
        this.isLoading = false
      }
    },

    async createResident(companySlug: string, input: CreateResidentInput): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: CreateManagementResidentRequestDto = {
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        idCode: input.idCode.trim(),
        preferredLanguage: input.preferredLanguage.trim() || null,
      }

      try {
        const createResult = await managementClient.createResident(companySlug, payload)

        if (!createResult.ok) {
          this.fieldErrors = createResult.error.fieldErrors
          this.pageError = createResult.error.message
          return false
        }

        const loaded = await this.loadResidents(companySlug)
        if (!loaded && !this.pageError) {
          this.pageError = 'Resident was created but list refresh failed.'
        }

        return true
      } finally {
        this.submitPending = false
      }
    },
  },
})
