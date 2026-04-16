import { defineStore } from 'pinia'
import type { ApiFieldErrors } from '@/api/common/apiError'
import { unitClient } from '@/api/unit/unitClient'
import type {
  ApiDashboardDto,
  UnitProfileDto,
  UpdateUnitProfileRequestDto,
} from '@/api/unit/unit.types'
import type { RouteContext } from '@/utils/routeContext'

export interface UnitDashboardData {
  title: string
  sectionLabel: string
  widgets: string[]
  routeContext: RouteContext | null
}

export interface UnitProfileData {
  unitId: string | null
  unitSlug: string
  unitNr: string
  floorNr: number | null
  sizeM2: number | null
  notes: string
  isActive: boolean
  routeContext: RouteContext | null
}

export interface UpdateUnitProfileInput {
  unitNr: string
  floorNr: string
  sizeM2: string
  notes: string
  isActive: boolean
}

interface UnitWorkspaceState {
  isLoading: boolean
  submitPending: boolean
  pageError: string | null
  fieldErrors: ApiFieldErrors
  dashboard: UnitDashboardData | null
  profile: UnitProfileData | null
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

function toDashboard(input: ApiDashboardDto | null | undefined): UnitDashboardData | null {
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

function toProfile(input: UnitProfileDto | null | undefined): UnitProfileData | null {
  if (!input) {
    return null
  }

  const unitSlug = toStringOrEmpty(input.unitSlug)
  const unitNr = toStringOrEmpty(input.unitNr)

  if (!unitSlug || !unitNr) {
    return null
  }

  return {
    unitId: typeof input.unitId === 'string' ? input.unitId : null,
    unitSlug,
    unitNr,
    floorNr: typeof input.floorNr === 'number' ? input.floorNr : null,
    sizeM2: typeof input.sizeM2 === 'number' ? input.sizeM2 : null,
    notes: toStringOrEmpty(input.notes),
    isActive: Boolean(input.isActive),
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

export const useUnitWorkspaceStore = defineStore('unitWorkspaceStore', {
  state: (): UnitWorkspaceState => ({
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
      unitSlug: string,
    ): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await unitClient.getDashboard(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
        )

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
      unitSlug: string,
    ): Promise<boolean> {
      this.isLoading = true
      this.pageError = null

      try {
        const result = await unitClient.getProfile(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
        )

        if (!result.ok) {
          this.pageError = result.error.message
          this.profile = null
          return false
        }

        this.profile = toProfile(result.data.profile)

        if (!this.profile) {
          this.pageError = 'Unit profile response did not include a usable profile.'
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
      unitSlug: string,
      input: UpdateUnitProfileInput,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      const payload: UpdateUnitProfileRequestDto = {
        unitNr: input.unitNr.trim(),
        floorNr: parseOptionalInteger(input.floorNr),
        sizeM2: parseOptionalNumber(input.sizeM2),
        notes: input.notes.trim() || null,
        isActive: input.isActive,
      }

      try {
        const result = await unitClient.updateProfile(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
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

        const loaded = await this.loadProfile(companySlug, customerSlug, propertySlug, unitSlug)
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
      unitSlug: string,
      confirmationUnitNr: string,
    ): Promise<boolean> {
      this.submitPending = true
      this.fieldErrors = {}
      this.pageError = null

      try {
        const result = await unitClient.deleteProfile(
          companySlug,
          customerSlug,
          propertySlug,
          unitSlug,
          {
            confirmationUnitNr: confirmationUnitNr.trim(),
          },
        )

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
