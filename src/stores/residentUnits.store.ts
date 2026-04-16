import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import type { ApiRouteContextDto } from '@/api/onboarding/onboarding.types'
import { residentClient } from '@/api/resident/residentClient'
import type {
  LookupOptionDto,
  ResidentPropertySearchResultDto,
  ResidentPropertyUnitOptionDto,
  ResidentUnitLeaseDto,
  UpdateResidentLeaseRequestDto,
} from '@/api/resident/resident.types'
import type { RouteContext } from '@/utils/routeContext'

export interface ResidentLeaseItem {
  leaseId: string
  residentId: string
  propertyId: string | null
  propertyName: string
  propertySlug: string
  unitId: string
  unitName: string
  unitSlug: string
  leaseRoleId: string
  leaseRoleCode: string
  leaseRoleLabel: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

export interface ResidentLeaseRoleOption {
  id: string
  code: string
  label: string
}

export interface ResidentPropertySearchItem {
  propertyId: string
  customerId: string | null
  propertySlug: string
  propertyName: string
  customerSlug: string
  customerName: string
  addressLine: string
  city: string
  postalCode: string
}

export interface ResidentPropertyUnitItem {
  unitId: string
  unitSlug: string
  unitNr: string
  floorNr: number | null
  isActive: boolean
}

export interface CreateResidentLeaseInput {
  unitId: string
  leaseRoleId: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

export interface UpdateResidentLeaseInput {
  leaseRoleId: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

interface ResidentUnitsState {
  isLoading: boolean
  searchPending: boolean
  propertyUnitsPending: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  routeContext: RouteContext | null
  leases: ResidentLeaseItem[]
  leaseRoles: ResidentLeaseRoleOption[]
  propertySearchTerm: string
  propertySearchResults: ResidentPropertySearchItem[]
  selectedPropertyId: string
  selectedPropertyUnits: ResidentPropertyUnitItem[]
}

function toStringOrEmpty(value: string | null | undefined): string {
  return typeof value === 'string' ? value : ''
}

function toRouteContext(input: ApiRouteContextDto | null | undefined): RouteContext | null {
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

function toLeaseRoleOption(input: LookupOptionDto): ResidentLeaseRoleOption | null {
  const id = toStringOrEmpty(input.id)
  if (!id) {
    return null
  }

  return {
    id,
    code: toStringOrEmpty(input.code),
    label: toStringOrEmpty(input.label) || id,
  }
}

function toLeaseItem(input: ResidentUnitLeaseDto): ResidentLeaseItem | null {
  const leaseId = toStringOrEmpty(input.leaseId)
  const residentId = toStringOrEmpty(input.residentId)
  const unitId = toStringOrEmpty(input.unitId)
  const leaseRoleId = toStringOrEmpty(input.leaseRoleId)
  const startDate = toStringOrEmpty(input.startDate)

  if (!leaseId || !residentId || !unitId || !leaseRoleId || !startDate) {
    return null
  }

  return {
    leaseId,
    residentId,
    propertyId: toStringOrEmpty(input.propertyId) || null,
    propertyName: toStringOrEmpty(input.propertyName),
    propertySlug: toStringOrEmpty(input.propertySlug),
    unitId,
    unitName: toStringOrEmpty(input.unitNr),
    unitSlug: toStringOrEmpty(input.unitSlug),
    leaseRoleId,
    leaseRoleCode: toStringOrEmpty(input.leaseRoleCode),
    leaseRoleLabel: toStringOrEmpty(input.leaseRoleLabel),
    startDate,
    endDate: toStringOrEmpty(input.endDate),
    isActive: Boolean(input.isActive),
    notes: toStringOrEmpty(input.notes),
  }
}

function toPropertySearchItem(
  input: ResidentPropertySearchResultDto,
): ResidentPropertySearchItem | null {
  const propertyId = toStringOrEmpty(input.propertyId)
  if (!propertyId) {
    return null
  }

  return {
    propertyId,
    customerId: toStringOrEmpty(input.customerId) || null,
    propertySlug: toStringOrEmpty(input.propertySlug),
    propertyName: toStringOrEmpty(input.propertyName),
    customerSlug: toStringOrEmpty(input.customerSlug),
    customerName: toStringOrEmpty(input.customerName),
    addressLine: toStringOrEmpty(input.addressLine),
    city: toStringOrEmpty(input.city),
    postalCode: toStringOrEmpty(input.postalCode),
  }
}

function toPropertyUnitItem(input: ResidentPropertyUnitOptionDto): ResidentPropertyUnitItem | null {
  const unitId = toStringOrEmpty(input.unitId)
  if (!unitId) {
    return null
  }

  return {
    unitId,
    unitSlug: toStringOrEmpty(input.unitSlug),
    unitNr: toStringOrEmpty(input.unitNr),
    floorNr: typeof input.floorNr === 'number' ? input.floorNr : null,
    isActive: Boolean(input.isActive),
  }
}

function normalizeDate(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export const useResidentUnitsStore = defineStore('residentUnitsStore', {
  state: (): ResidentUnitsState => ({
    isLoading: false,
    searchPending: false,
    propertyUnitsPending: false,
    submitPending: false,
    pageError: null,
    fieldErrors: {},
    routeContext: null,
    leases: [],
    leaseRoles: [],
    propertySearchTerm: '',
    propertySearchResults: [],
    selectedPropertyId: '',
    selectedPropertyUnits: [],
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

    clearPropertySearch(): void {
      this.propertySearchTerm = ''
      this.propertySearchResults = []
    },

    clearPropertyUnitsSelection(): void {
      this.selectedPropertyId = ''
      this.selectedPropertyUnits = []
    },

    async loadBootstrap(companySlug: string, residentIdCode: string): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await residentClient.getUnitsBootstrap(companySlug, residentIdCode)

        if (!result.ok) {
          this.pageError = result.error.message
          this.routeContext = null
          this.leases = []
          this.leaseRoles = []
          return false
        }

        this.routeContext = toRouteContext(result.data.routeContext)
        this.leases = (Array.isArray(result.data.leases) ? result.data.leases : [])
          .map((entry) => toLeaseItem(entry))
          .filter((entry): entry is ResidentLeaseItem => entry !== null)

        this.leaseRoles = (Array.isArray(result.data.leaseRoles) ? result.data.leaseRoles : [])
          .map((entry) => toLeaseRoleOption(entry))
          .filter((entry): entry is ResidentLeaseRoleOption => entry !== null)

        return true
      } finally {
        this.isLoading = false
      }
    },

    async searchProperties(
      companySlug: string,
      residentIdCode: string,
      term: string,
    ): Promise<boolean> {
      const trimmed = term.trim()
      this.propertySearchTerm = term
      this.pageError = null

      if (!trimmed) {
        this.propertySearchResults = []
        return true
      }

      this.searchPending = true

      try {
        const result = await residentClient.searchProperties(companySlug, residentIdCode, trimmed)

        if (!result.ok) {
          this.pageError = result.error.message
          this.propertySearchResults = []
          return false
        }

        this.propertySearchResults = (
          Array.isArray(result.data.properties) ? result.data.properties : []
        )
          .map((entry) => toPropertySearchItem(entry))
          .filter((entry): entry is ResidentPropertySearchItem => entry !== null)

        return true
      } finally {
        this.searchPending = false
      }
    },

    async loadPropertyUnits(
      companySlug: string,
      residentIdCode: string,
      propertyId: string,
    ): Promise<boolean> {
      this.propertyUnitsPending = true
      this.pageError = null
      this.selectedPropertyId = propertyId

      try {
        const result = await residentClient.getPropertyUnits(
          companySlug,
          residentIdCode,
          propertyId,
        )

        if (!result.ok) {
          this.pageError = result.error.message
          this.selectedPropertyUnits = []
          return false
        }

        this.selectedPropertyUnits = (Array.isArray(result.data.units) ? result.data.units : [])
          .map((entry) => toPropertyUnitItem(entry))
          .filter((entry): entry is ResidentPropertyUnitItem => entry !== null)

        return true
      } finally {
        this.propertyUnitsPending = false
      }
    },

    async createLease(
      companySlug: string,
      residentIdCode: string,
      input: CreateResidentLeaseInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      try {
        const result = await residentClient.createLease(companySlug, residentIdCode, {
          unitId: input.unitId.trim(),
          leaseRoleId: input.leaseRoleId.trim(),
          startDate: input.startDate.trim(),
          endDate: normalizeDate(input.endDate),
          isActive: input.isActive,
          notes: input.notes.trim() || null,
        })

        if (!result.ok) {
          this.fieldErrors = result.error.fieldErrors
          this.pageError = result.error.message
          return false
        }

        const loaded = await this.loadBootstrap(companySlug, residentIdCode)
        if (!loaded && !this.pageError) {
          this.pageError = 'Lease was created but resident units reload failed.'
        }

        return loaded
      } finally {
        this.submitPending = false
      }
    },

    async updateLease(
      companySlug: string,
      residentIdCode: string,
      leaseId: string,
      input: UpdateResidentLeaseInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: UpdateResidentLeaseRequestDto = {
        leaseRoleId: input.leaseRoleId.trim(),
        startDate: input.startDate.trim(),
        endDate: normalizeDate(input.endDate),
        isActive: input.isActive,
        notes: input.notes.trim() || null,
      }

      try {
        const result = await residentClient.updateLease(
          companySlug,
          residentIdCode,
          leaseId,
          payload,
        )

        if (!result.ok) {
          this.fieldErrors = result.error.fieldErrors
          this.pageError = result.error.message
          return false
        }

        const loaded = await this.loadBootstrap(companySlug, residentIdCode)
        if (!loaded && !this.pageError) {
          this.pageError = 'Lease was updated but resident units reload failed.'
        }

        return loaded
      } finally {
        this.submitPending = false
      }
    },

    async deleteLease(
      companySlug: string,
      residentIdCode: string,
      leaseId: string,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      try {
        const result = await residentClient.deleteLease(companySlug, residentIdCode, leaseId)

        if (!result.ok) {
          this.fieldErrors = result.error.fieldErrors
          this.pageError = result.error.message
          return false
        }

        const loaded = await this.loadBootstrap(companySlug, residentIdCode)
        if (!loaded && !this.pageError) {
          this.pageError = 'Lease was deleted but resident units reload failed.'
        }

        return loaded
      } finally {
        this.submitPending = false
      }
    },
  },
})
