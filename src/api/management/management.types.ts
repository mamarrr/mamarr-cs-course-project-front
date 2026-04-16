import type { ApiRouteContextDto } from '@/api/onboarding/onboarding.types'

export interface ManagementCustomerSummaryDto {
  customerId?: string
  customerSlug?: string | null
  name?: string | null
  registryCode?: string | null
  billingEmail?: string | null
  billingAddress?: string | null
  phone?: string | null
  routeContext?: ApiRouteContextDto | null
}

export interface ManagementCustomersResponseDto {
  customers?: ManagementCustomerSummaryDto[] | null
}

export interface CreateManagementCustomerRequestDto {
  name: string
  registryCode: string
  billingEmail?: string | null
  billingAddress?: string | null
  phone?: string | null
}

export interface CreateManagementCustomerResponseDto {
  customerId?: string
  customerSlug?: string | null
  routeContext?: ApiRouteContextDto | null
}

export interface ManagementResidentSummaryDto {
  residentId?: string
  firstName?: string | null
  lastName?: string | null
  fullName?: string | null
  idCode?: string | null
  preferredLanguage?: string | null
  isActive?: boolean
  routeContext?: ApiRouteContextDto | null
}

export interface ManagementResidentsResponseDto {
  residents?: ManagementResidentSummaryDto[] | null
}

export interface CreateManagementResidentRequestDto {
  firstName: string
  lastName: string
  idCode: string
  preferredLanguage?: string | null
}

export interface CreateManagementResidentResponseDto {
  residentId?: string
  residentIdCode?: string | null
  routeContext?: ApiRouteContextDto | null
}
