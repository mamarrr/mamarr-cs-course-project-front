import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import { propertyClient } from '@/api/property/propertyClient'
import type {
  CreatePropertyUnitRequestDto,
  PropertyUnitSummaryDto,
} from '@/api/property/property.types'
import type { RouteContext } from '@/utils/routeContext'

export interface PropertyUnitListItem {
  unitId: string | null
  slug: string
  unitNr: string
  floorNr: number | null
  sizeM2: number | null
  routeContext: RouteContext | null
}

export interface CreatePropertyUnitInput {
  unitNr: string
  floorNr: string
  sizeM2: string
  notes: string
}

interface PropertyUnitsState {
  isLoading: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  items: PropertyUnitListItem[]
}

function toStringOrEmpty(value: string | null | undefined): string {
  return typeof value === 'string' ? value : ''
}

function toRouteContext(input: PropertyUnitSummaryDto['routeContext']): RouteContext | null {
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

function toUnitListItem(input: PropertyUnitSummaryDto): PropertyUnitListItem | null {
  const slug = toStringOrEmpty(input.unitSlug)
  const unitNr = toStringOrEmpty(input.unitNr)

  if (!slug || !unitNr) {
    return null
  }

  return {
    unitId: typeof input.unitId === 'string' ? input.unitId : null,
    slug,
    unitNr,
    floorNr: typeof input.floorNr === 'number' ? input.floorNr : null,
    sizeM2: typeof input.sizeM2 === 'number' ? input.sizeM2 : null,
    routeContext: toRouteContext(input.routeContext),
  }
}

function parseOptionalInteger(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) {
    return null
  }

  const parsed = Number(trimmed)
  if (!Number.isInteger(parsed)) {
    return null
  }

  return parsed
}

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) {
    return null
  }

  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed)) {
    return null
  }

  return parsed
}

export const usePropertyUnitsStore = defineStore('propertyUnitsStore', {
  state: (): PropertyUnitsState => ({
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

    async loadUnits(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
    ): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await propertyClient.getUnits(companySlug, customerSlug, propertySlug)

        if (!result.ok) {
          this.pageError = result.error.message
          this.items = []
          return false
        }

        const source = Array.isArray(result.data.units) ? result.data.units : []
        this.items = source
          .map((entry) => toUnitListItem(entry))
          .filter((entry): entry is PropertyUnitListItem => entry !== null)
        return true
      } finally {
        this.isLoading = false
      }
    },

    async createUnit(
      companySlug: string,
      customerSlug: string,
      propertySlug: string,
      input: CreatePropertyUnitInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: CreatePropertyUnitRequestDto = {
        unitNr: input.unitNr.trim(),
        floorNr: parseOptionalInteger(input.floorNr),
        sizeM2: parseOptionalNumber(input.sizeM2),
        notes: input.notes.trim() || null,
      }

      try {
        const createResult = await propertyClient.createUnit(
          companySlug,
          customerSlug,
          propertySlug,
          payload,
        )

        if (!createResult.ok) {
          this.fieldErrors = createResult.error.fieldErrors
          this.pageError = createResult.error.message
          return false
        }

        const loaded = await this.loadUnits(companySlug, customerSlug, propertySlug)
        if (!loaded && !this.pageError) {
          this.pageError = 'Unit was created but list refresh failed.'
        }

        return true
      } finally {
        this.submitPending = false
      }
    },
  },
})
