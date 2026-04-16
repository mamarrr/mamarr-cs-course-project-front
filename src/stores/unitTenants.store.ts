import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import type { ApiRouteContextDto } from '@/api/onboarding/onboarding.types'
import { unitClient } from '@/api/unit/unitClient'
import type {
  LookupOptionDto,
  UnitResidentSearchResultDto,
  UnitTenantLeaseDto,
  UpdateUnitLeaseRequestDto,
} from '@/api/unit/unit.types'
import type { RouteContext } from '@/utils/routeContext'

export interface UnitTenantLeaseItem {
  leaseId: string
  residentId: string
  unitId: string | null
  propertyId: string | null
  residentName: string
  residentIdCode: string
  leaseRoleId: string
  leaseRoleCode: string
  leaseRoleLabel: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

export interface UnitLeaseRoleOption {
  id: string
  code: string
  label: string
}

export interface UnitResidentSearchItem {
  residentId: string
  fullName: string
  idCode: string
  isActive: boolean
}

export interface CreateUnitLeaseInput {
  residentId: string
  leaseRoleId: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

export interface UpdateUnitLeaseInput {
  leaseRoleId: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

interface UnitTenantsState {
  isLoading: boolean
  searchPending: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  routeContext: RouteContext | null
  leases: UnitTenantLeaseItem[]
  leaseRoles: UnitLeaseRoleOption[]
  residentSearchResults: UnitResidentSearchItem[]
  residentSearchTerm: string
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

function toLeaseRoleOption(input: LookupOptionDto): UnitLeaseRoleOption | null {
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

function toLeaseItem(input: UnitTenantLeaseDto): UnitTenantLeaseItem | null {
  const leaseId = toStringOrEmpty(input.leaseId)
  const residentId = toStringOrEmpty(input.residentId)
  const leaseRoleId = toStringOrEmpty(input.leaseRoleId)
  const startDate = toStringOrEmpty(input.startDate)

  if (!leaseId || !residentId || !leaseRoleId || !startDate) {
    return null
  }

  return {
    leaseId,
    residentId,
    unitId: toStringOrEmpty(input.unitId) || null,
    propertyId: toStringOrEmpty(input.propertyId) || null,
    residentName: toStringOrEmpty(input.residentFullName),
    residentIdCode: toStringOrEmpty(input.residentIdCode),
    leaseRoleId,
    leaseRoleCode: toStringOrEmpty(input.leaseRoleCode),
    leaseRoleLabel: toStringOrEmpty(input.leaseRoleLabel),
    startDate,
    endDate: toStringOrEmpty(input.endDate),
    isActive: Boolean(input.isActive),
    notes: toStringOrEmpty(input.notes),
  }
}

function toResidentSearchItem(input: UnitResidentSearchResultDto): UnitResidentSearchItem | null {
  const residentId = toStringOrEmpty(input.residentId)
  if (!residentId) {
    return null
  }

  return {
    residentId,
    fullName: toStringOrEmpty(input.fullName),
    idCode: toStringOrEmpty(input.idCode),
    isActive: Boolean(input.isActive),
  }
}

function normalizeDate(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export const useUnitTenantsStore = defineStore('unitTenantsStore', {
  state: (): UnitTenantsState => ({
    isLoading: false,
    searchPending: false,
    submitPending: false,
    pageError: null,
    fieldErrors: {},
    routeContext: null,
    leases: [],
    leaseRoles: [],
    residentSearchResults: [],
    residentSearchTerm: '',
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

    clearSearchResults(): void {
      this.residentSearchTerm = ''
      this.residentSearchResults = []
    },

    async loadBootstrap(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
      unitSlug: string,
    ): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await unitClient.getTenantsBootstrap(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
        )

        if (!result.ok) {
          this.pageError = result.error.message
          this.leases = []
          this.leaseRoles = []
          return false
        }

        this.routeContext = toRouteContext(result.data.routeContext)
        this.leases = (Array.isArray(result.data.leases) ? result.data.leases : [])
          .map((entry) => toLeaseItem(entry))
          .filter((entry): entry is UnitTenantLeaseItem => entry !== null)

        this.leaseRoles = (Array.isArray(result.data.leaseRoles) ? result.data.leaseRoles : [])
          .map((entry) => toLeaseRoleOption(entry))
          .filter((entry): entry is UnitLeaseRoleOption => entry !== null)

        return true
      } finally {
        this.isLoading = false
      }
    },

    async searchResidents(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
      unitSlug: string,
      term: string,
    ): Promise<boolean> {
      const trimmed = term.trim()
      this.residentSearchTerm = term
      this.pageError = null

      if (!trimmed) {
        this.residentSearchResults = []
        return true
      }

      this.searchPending = true

      try {
        const result = await unitClient.searchResidents(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
          trimmed,
        )

        if (!result.ok) {
          this.pageError = result.error.message
          this.residentSearchResults = []
          return false
        }

        this.residentSearchResults = (
          Array.isArray(result.data.residents) ? result.data.residents : []
        )
          .map((entry) => toResidentSearchItem(entry))
          .filter((entry): entry is UnitResidentSearchItem => entry !== null)

        return true
      } finally {
        this.searchPending = false
      }
    },

    async createLease(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
      unitSlug: string,
      input: CreateUnitLeaseInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      try {
        const result = await unitClient.createLease(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
          {
            residentId: input.residentId.trim(),
            leaseRoleId: input.leaseRoleId.trim(),
            startDate: input.startDate.trim(),
            endDate: normalizeDate(input.endDate),
            isActive: input.isActive,
            notes: input.notes.trim() || null,
          },
        )

        if (!result.ok) {
          this.fieldErrors = result.error.fieldErrors
          this.pageError = result.error.message
          return false
        }

        const loaded = await this.loadBootstrap(companySlug, customerSlug, propertySlug, unitSlug)
        if (!loaded && !this.pageError) {
          this.pageError = 'Lease was created but tenants list reload failed.'
        }

        return loaded
      } finally {
        this.submitPending = false
      }
    },

    async updateLease(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
      unitSlug: string,
      leaseId: string,
      input: UpdateUnitLeaseInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: UpdateUnitLeaseRequestDto = {
        leaseRoleId: input.leaseRoleId.trim(),
        startDate: input.startDate.trim(),
        endDate: normalizeDate(input.endDate),
        isActive: input.isActive,
        notes: input.notes.trim() || null,
      }

      try {
        const result = await unitClient.updateLease(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
          leaseId,
          payload,
        )

        if (!result.ok) {
          this.fieldErrors = result.error.fieldErrors
          this.pageError = result.error.message
          return false
        }

        const loaded = await this.loadBootstrap(companySlug, customerSlug, propertySlug, unitSlug)
        if (!loaded && !this.pageError) {
          this.pageError = 'Lease was updated but tenants list reload failed.'
        }

        return loaded
      } finally {
        this.submitPending = false
      }
    },

    async deleteLease(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
      unitSlug: string,
      leaseId: string,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      try {
        const result = await unitClient.deleteLease(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
          leaseId,
        )

        if (!result.ok) {
          this.fieldErrors = result.error.fieldErrors
          this.pageError = result.error.message
          return false
        }

        const loaded = await this.loadBootstrap(companySlug, customerSlug, propertySlug, unitSlug)
        if (!loaded && !this.pageError) {
          this.pageError = 'Lease was deleted but tenants list reload failed.'
        }

        return loaded
      } finally {
        this.submitPending = false
      }
    },
  },
})
