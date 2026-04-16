import type { RouteLocationNormalizedLoaded, RouteParams } from 'vue-router'
import { RouteNames } from '@/router/routeNames'

export interface RouteContext {
  companySlug?: string
  customerSlug?: string
  propertySlug?: string
  unitSlug?: string
  residentIdCode?: string
}

export interface CompanyRouteParams {
  companySlug: string
}

export interface CustomerRouteParams extends CompanyRouteParams {
  customerSlug: string
}

export interface PropertyRouteParams extends CustomerRouteParams {
  propertySlug: string
}

export interface UnitRouteParams extends PropertyRouteParams {
  unitSlug: string
}

export interface ResidentRouteParams extends CompanyRouteParams {
  residentIdCode: string
}

export interface BreadcrumbItem {
  label: string
  routeName?: string
  params?: RouteParams
}

type WorkspaceRouteName = (typeof RouteNames)[keyof typeof RouteNames]

function paramAsString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

export function useRouteContext(route: RouteLocationNormalizedLoaded): RouteContext {
  return {
    companySlug: paramAsString(route.params.companySlug),
    customerSlug: paramAsString(route.params.customerSlug),
    propertySlug: paramAsString(route.params.propertySlug),
    unitSlug: paramAsString(route.params.unitSlug),
    residentIdCode: paramAsString(route.params.residentIdCode),
  }
}

export function buildBreadcrumbs(
  context: RouteContext,
  currentRouteName?: string | null,
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = []

  if (!context.companySlug) {
    return items
  }

  items.push({
    label: `Company ${context.companySlug}`,
    routeName: RouteNames.MANAGEMENT_CUSTOMERS,
    params: { companySlug: context.companySlug },
  })

  const routeName = (currentRouteName ?? null) as WorkspaceRouteName | null

  const inCustomerChain = Boolean(context.customerSlug)
  const inResidentChain = Boolean(context.residentIdCode)

  if (
    inCustomerChain ||
    routeName === RouteNames.MANAGEMENT_CUSTOMERS ||
    routeName === RouteNames.CUSTOMER_DASHBOARD ||
    routeName === RouteNames.CUSTOMER_PROFILE ||
    routeName === RouteNames.CUSTOMER_PROPERTIES ||
    routeName === RouteNames.PROPERTY_DASHBOARD ||
    routeName === RouteNames.PROPERTY_PROFILE ||
    routeName === RouteNames.PROPERTY_UNITS ||
    routeName === RouteNames.UNIT_DASHBOARD ||
    routeName === RouteNames.UNIT_PROFILE ||
    routeName === RouteNames.UNIT_TENANTS
  ) {
    items.push({
      label: 'Customers',
      routeName: RouteNames.MANAGEMENT_CUSTOMERS,
      params: { companySlug: context.companySlug },
    })
  }

  if (inResidentChain || routeName === RouteNames.MANAGEMENT_RESIDENTS) {
    items.push({
      label: 'Residents',
      routeName: RouteNames.MANAGEMENT_RESIDENTS,
      params: { companySlug: context.companySlug },
    })
  }

  if (context.customerSlug) {
    items.push({
      label: `Customer ${context.customerSlug}`,
      routeName: RouteNames.CUSTOMER_DASHBOARD,
      params: {
        companySlug: context.companySlug,
        customerSlug: context.customerSlug,
      },
    })
  }

  if (context.propertySlug && context.customerSlug) {
    items.push({
      label: `Property ${context.propertySlug}`,
      routeName: RouteNames.PROPERTY_DASHBOARD,
      params: {
        companySlug: context.companySlug,
        customerSlug: context.customerSlug,
        propertySlug: context.propertySlug,
      },
    })
  }

  if (context.unitSlug && context.customerSlug && context.propertySlug) {
    items.push({
      label: `Unit ${context.unitSlug}`,
      routeName: RouteNames.UNIT_DASHBOARD,
      params: {
        companySlug: context.companySlug,
        customerSlug: context.customerSlug,
        propertySlug: context.propertySlug,
        unitSlug: context.unitSlug,
      },
    })
  }

  if (context.residentIdCode) {
    items.push({
      label: `Resident ${context.residentIdCode}`,
      routeName: RouteNames.RESIDENT_DASHBOARD,
      params: {
        companySlug: context.companySlug,
        residentIdCode: context.residentIdCode,
      },
    })
  }

  if (routeName === RouteNames.MANAGEMENT_RESIDENTS) {
    items.push({ label: 'List' })
  }

  if (routeName === RouteNames.MANAGEMENT_CUSTOMERS) {
    items.push({ label: 'List' })
  }

  if (routeName === RouteNames.CUSTOMER_DASHBOARD) {
    items.push({ label: 'Dashboard' })
  }

  if (routeName === RouteNames.CUSTOMER_PROFILE) {
    items.push({ label: 'Profile' })
  }

  if (routeName === RouteNames.CUSTOMER_PROPERTIES) {
    items.push({ label: 'Properties' })
  }

  if (routeName === RouteNames.PROPERTY_DASHBOARD) {
    items.push({ label: 'Dashboard' })
  }

  if (routeName === RouteNames.PROPERTY_PROFILE) {
    items.push({ label: 'Profile' })
  }

  if (routeName === RouteNames.PROPERTY_UNITS) {
    items.push({ label: 'Units' })
  }

  if (routeName === RouteNames.UNIT_DASHBOARD) {
    items.push({ label: 'Dashboard' })
  }

  if (routeName === RouteNames.UNIT_PROFILE) {
    items.push({ label: 'Profile' })
  }

  if (routeName === RouteNames.UNIT_TENANTS) {
    items.push({ label: 'Tenants' })
  }

  if (routeName === RouteNames.RESIDENT_PROFILE) {
    items.push({ label: 'Details' })
  }

  if (routeName === RouteNames.RESIDENT_DASHBOARD) {
    items.push({ label: 'Dashboard' })
  }

  if (routeName === RouteNames.RESIDENT_UNITS) {
    items.push({ label: 'Units' })
  }

  return items
}

export function toCompanyParams(context: RouteContext): CompanyRouteParams | null {
  if (!context.companySlug) {
    return null
  }

  return { companySlug: context.companySlug }
}

export function toCustomerParams(context: RouteContext): CustomerRouteParams | null {
  if (!context.companySlug || !context.customerSlug) {
    return null
  }

  return {
    companySlug: context.companySlug,
    customerSlug: context.customerSlug,
  }
}

export function toPropertyParams(context: RouteContext): PropertyRouteParams | null {
  if (!context.companySlug || !context.customerSlug || !context.propertySlug) {
    return null
  }

  return {
    companySlug: context.companySlug,
    customerSlug: context.customerSlug,
    propertySlug: context.propertySlug,
  }
}

export function toUnitParams(context: RouteContext): UnitRouteParams | null {
  if (!context.companySlug || !context.customerSlug || !context.propertySlug || !context.unitSlug) {
    return null
  }

  return {
    companySlug: context.companySlug,
    customerSlug: context.customerSlug,
    propertySlug: context.propertySlug,
    unitSlug: context.unitSlug,
  }
}

export function toResidentParams(context: RouteContext): ResidentRouteParams | null {
  if (!context.companySlug || !context.residentIdCode) {
    return null
  }

  return {
    companySlug: context.companySlug,
    residentIdCode: context.residentIdCode,
  }
}
