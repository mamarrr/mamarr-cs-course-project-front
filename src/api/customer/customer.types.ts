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

export interface CustomerDashboardResponseDto {
  dashboard?: ApiDashboardDto | null
}

export interface CustomerProfileDto {
  customerId?: string
  customerSlug?: string | null
  name?: string | null
  registryCode?: string | null
  billingEmail?: string | null
  billingAddress?: string | null
  phone?: string | null
  isActive?: boolean
  routeContext?: ApiRouteContextDto | null
}

export interface CustomerProfileResponseDto {
  profile?: CustomerProfileDto | null
}

export interface UpdateCustomerProfileRequestDto {
  name: string
  registryCode: string
  billingEmail?: string | null
  billingAddress?: string | null
  phone?: string | null
  isActive: boolean
}

export interface DeleteCustomerProfileRequestDto {
  confirmationName: string
}

export interface CustomerPropertySummaryDto {
  propertyId?: string
  propertySlug?: string | null
  propertyName?: string | null
  addressLine?: string | null
  city?: string | null
  postalCode?: string | null
  propertyTypeId?: string
  propertyTypeCode?: string | null
  propertyTypeLabel?: string | null
  isActive?: boolean
  routeContext?: ApiRouteContextDto | null
}

export interface CustomerPropertiesResponseDto {
  properties?: CustomerPropertySummaryDto[] | null
  propertyTypeOptions?: LookupOptionDto[] | null
}

export interface CreateCustomerPropertyRequestDto {
  name: string
  addressLine: string
  city: string
  postalCode: string
  propertyTypeId: string
  notes?: string | null
  isActive: boolean
}

export interface CreateCustomerPropertyResponseDto {
  propertyId?: string
  propertySlug?: string | null
  routeContext?: ApiRouteContextDto | null
}
