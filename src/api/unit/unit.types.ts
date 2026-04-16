import type { ApiRouteContextDto } from '@/api/onboarding/onboarding.types'

export interface ApiDashboardDto {
  routeContext?: ApiRouteContextDto | null
  title?: string | null
  sectionLabel?: string | null
  widgets?: string[] | null
}

export interface LookupOptionDto {
  id?: string
  code?: string | null
  label?: string | null
}

export interface UnitDashboardResponseDto {
  dashboard?: ApiDashboardDto | null
}

export interface UnitProfileDto {
  unitId?: string
  unitSlug?: string | null
  unitNr?: string | null
  floorNr?: number | null
  sizeM2?: number | null
  notes?: string | null
  isActive?: boolean
  routeContext?: ApiRouteContextDto | null
}

export interface UnitProfileResponseDto {
  profile?: UnitProfileDto | null
}

export interface UpdateUnitProfileRequestDto {
  unitNr: string
  floorNr?: number | null
  sizeM2?: number | null
  notes?: string | null
  isActive: boolean
}

export interface DeleteUnitProfileRequestDto {
  confirmationUnitNr: string
}

export interface UnitTenantLeaseDto {
  leaseId?: string
  residentId?: string
  unitId?: string
  propertyId?: string
  residentFullName?: string | null
  residentIdCode?: string | null
  leaseRoleId?: string
  leaseRoleCode?: string | null
  leaseRoleLabel?: string | null
  startDate?: string
  endDate?: string | null
  isActive?: boolean
  notes?: string | null
}

export interface UnitTenantsBootstrapResponseDto {
  routeContext?: ApiRouteContextDto | null
  leases?: UnitTenantLeaseDto[] | null
  leaseRoles?: LookupOptionDto[] | null
}

export interface UnitResidentSearchResultDto {
  residentId?: string
  fullName?: string | null
  idCode?: string | null
  isActive?: boolean
}

export interface UnitResidentSearchResponseDto {
  residents?: UnitResidentSearchResultDto[] | null
}

export interface CreateUnitLeaseRequestDto {
  residentId: string
  leaseRoleId: string
  startDate: string
  endDate?: string | null
  isActive: boolean
  notes?: string | null
}

export interface UpdateUnitLeaseRequestDto {
  leaseRoleId: string
  startDate: string
  endDate?: string | null
  isActive: boolean
  notes?: string | null
}

export interface UnitLeaseCommandResponseDto {
  leaseId?: string
}
