export const RouteNames = {
  AUTH_LOGIN: 'auth.login',
  AUTH_REGISTER: 'auth.register',
  ONBOARDING_CONTEXTS: 'onboarding.contexts',
  ONBOARDING_CREATE_MANAGEMENT_COMPANY: 'onboarding.createManagementCompany',
  COMPANY_HOME: 'company.home',
  MANAGEMENT_CUSTOMERS: 'management.customers',
  MANAGEMENT_RESIDENTS: 'management.residents',
  CUSTOMER_DASHBOARD: 'customer.dashboard',
  CUSTOMER_PROFILE: 'customer.profile',
  CUSTOMER_PROPERTIES: 'customer.properties',
  PROPERTY_DASHBOARD: 'property.dashboard',
  PROPERTY_PROFILE: 'property.profile',
  PROPERTY_UNITS: 'property.units',
  UNIT_DASHBOARD: 'unit.dashboard',
  UNIT_PROFILE: 'unit.profile',
  UNIT_TENANTS: 'unit.tenants',
  RESIDENT_DASHBOARD: 'resident.dashboard',
  RESIDENT_PROFILE: 'resident.profile',
  RESIDENT_UNITS: 'resident.units',
} as const

export type AppRouteName = (typeof RouteNames)[keyof typeof RouteNames]

export const RoutePaths = {
  AUTH_LOGIN: '/auth/login',
  AUTH_REGISTER: '/auth/register',
  ONBOARDING_CONTEXTS: '/onboarding/contexts',
  ONBOARDING_CREATE_MANAGEMENT_COMPANY: '/onboarding/create-management-company',
  COMPANY_HOME: '/co/:companySlug',
  MANAGEMENT_CUSTOMERS: '/co/:companySlug/customers',
  MANAGEMENT_RESIDENTS: '/co/:companySlug/residents',
  CUSTOMER_DASHBOARD: '/co/:companySlug/customers/:customerSlug/dashboard',
  CUSTOMER_PROFILE: '/co/:companySlug/customers/:customerSlug/profile',
  CUSTOMER_PROPERTIES: '/co/:companySlug/customers/:customerSlug/properties',
  PROPERTY_DASHBOARD: '/co/:companySlug/customers/:customerSlug/properties/:propertySlug/dashboard',
  PROPERTY_PROFILE: '/co/:companySlug/customers/:customerSlug/properties/:propertySlug/profile',
  PROPERTY_UNITS: '/co/:companySlug/customers/:customerSlug/properties/:propertySlug/units',
  UNIT_DASHBOARD:
    '/co/:companySlug/customers/:customerSlug/properties/:propertySlug/units/:unitSlug/dashboard',
  UNIT_PROFILE:
    '/co/:companySlug/customers/:customerSlug/properties/:propertySlug/units/:unitSlug/profile',
  UNIT_TENANTS:
    '/co/:companySlug/customers/:customerSlug/properties/:propertySlug/units/:unitSlug/tenants',
  RESIDENT_DASHBOARD: '/co/:companySlug/residents/:residentIdCode/dashboard',
  RESIDENT_PROFILE: '/co/:companySlug/residents/:residentIdCode/profile',
  RESIDENT_UNITS: '/co/:companySlug/residents/:residentIdCode/units',
} as const
