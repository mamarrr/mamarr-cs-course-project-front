import type { ApiRouteContextDto } from '@/api/onboarding/onboarding.types'

export interface ApiDashboardDto {
  routeContext?: ApiRouteContextDto | null
  title?: string | null
  sectionLabel?: string | null
  widgets?: string[] | null
}

export interface PropertyDashboardResponseDto {
  dashboard?: ApiDashboardDto | null
}

export interface PropertyProfileDto {
  propertyId?: string
  propertySlug?: string | null
  name?: string | null
  addressLine?: string | null
  city?: string | null
  postalCode?: string | null
  notes?: string | null
  isActive?: boolean
  routeContext?: ApiRouteContextDto | null
}

export interface PropertyProfileResponseDto {
  profile?: PropertyProfileDto | null
}

export interface UpdatePropertyProfileRequestDto {
  name: string
  addressLine: string
  city: string
  postalCode: string
  notes?: string | null
  isActive: boolean
}

export interface DeletePropertyProfileRequestDto {
  confirmationName: string
}

export interface PropertyUnitSummaryDto {
  unitId?: string
  unitSlug?: string | null
  unitNr?: string | null
  floorNr?: number | null
  sizeM2?: number | null
  routeContext?: ApiRouteContextDto | null
}

export interface PropertyUnitsResponseDto {
  units?: PropertyUnitSummaryDto[] | null
}

export interface CreatePropertyUnitRequestDto {
  unitNr: string
  floorNr?: number | null
  sizeM2?: number | null
  notes?: string | null
}

export interface CreatePropertyUnitResponseDto {
  unitId?: string
  unitSlug?: string | null
  routeContext?: ApiRouteContextDto | null
}
