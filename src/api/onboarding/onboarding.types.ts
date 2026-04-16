export interface ApiRouteContextDto {
  companySlug?: string | null
  companyName?: string | null
  customerSlug?: string | null
  customerName?: string | null
  propertySlug?: string | null
  propertyName?: string | null
  unitSlug?: string | null
  unitName?: string | null
  residentIdCode?: string | null
  residentDisplayName?: string | null
  currentSection?: string | null
}

export interface OnboardingContextSummaryDto {
  contextType?: string | null
  label?: string | null
  isDefault?: boolean
  routeContext?: ApiRouteContextDto | null
}

export interface OnboardingContextsResponseDto {
  contexts?: OnboardingContextSummaryDto[] | null
  defaultContext?: OnboardingContextSummaryDto | null
}

export interface CreateManagementCompanyRequestDto {
  name: string
  registryCode: string
  vatNumber: string
  email: string
  phone: string
  address: string
}

export interface CreateManagementCompanyResponseDto {
  managementCompanyId?: string
  managementCompanySlug?: string | null
  routeContext?: ApiRouteContextDto | null
}
