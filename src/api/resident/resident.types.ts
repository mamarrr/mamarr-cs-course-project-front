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

export interface ResidentDashboardResponseDto {
  dashboard?: ApiDashboardDto | null
}

export interface ResidentProfileDto {
  residentId?: string
  residentIdCode?: string | null
  firstName?: string | null
  lastName?: string | null
  preferredLanguage?: string | null
  isActive?: boolean
  routeContext?: ApiRouteContextDto | null
}

export interface ResidentProfileResponseDto {
  profile?: ResidentProfileDto | null
}

export interface UpdateResidentProfileRequestDto {
  firstName: string
  lastName: string
  idCode: string
  preferredLanguage?: string | null
  isActive: boolean
}

export interface DeleteResidentProfileRequestDto {
  confirmationIdCode: string
}

export interface ResidentUnitLeaseDto {
  leaseId?: string
  residentId?: string
  unitId?: string
  propertyId?: string
  propertyName?: string | null
  propertySlug?: string | null
  unitNr?: string | null
  unitSlug?: string | null
  leaseRoleId?: string
  leaseRoleCode?: string | null
  leaseRoleLabel?: string | null
  startDate?: string
  endDate?: string | null
  isActive?: boolean
  notes?: string | null
}

export interface ResidentUnitsBootstrapResponseDto {
  routeContext?: ApiRouteContextDto | null
  leases?: ResidentUnitLeaseDto[] | null
  leaseRoles?: LookupOptionDto[] | null
}

export interface ResidentPropertySearchResultDto {
  propertyId?: string
  customerId?: string
  propertySlug?: string | null
  propertyName?: string | null
  customerSlug?: string | null
  customerName?: string | null
  addressLine?: string | null
  city?: string | null
  postalCode?: string | null
}

export interface ResidentPropertySearchResponseDto {
  properties?: ResidentPropertySearchResultDto[] | null
}

export interface ResidentPropertyUnitOptionDto {
  unitId?: string
  unitSlug?: string | null
  unitNr?: string | null
  floorNr?: number | null
  isActive?: boolean
}

export interface ResidentPropertyUnitsResponseDto {
  units?: ResidentPropertyUnitOptionDto[] | null
}

export interface CreateResidentLeaseRequestDto {
  unitId: string
  leaseRoleId: string
  startDate: string
  endDate?: string | null
  isActive: boolean
  notes?: string | null
}

export interface UpdateResidentLeaseRequestDto {
  leaseRoleId: string
  startDate: string
  endDate?: string | null
  isActive: boolean
  notes?: string | null
}

export interface ResidentLeaseCommandResponseDto {
  leaseId?: string
}
