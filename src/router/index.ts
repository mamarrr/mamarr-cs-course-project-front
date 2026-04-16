import { createRouter, createWebHistory } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import WorkspaceLayout from '@/layouts/WorkspaceLayout.vue'
import { applyRouterGuards } from '@/router/guards'
import { RouteNames } from '@/router/routeNames'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/auth',
      component: AuthLayout,
      meta: { requiresGuest: true },
      children: [
        {
          path: 'login',
          name: RouteNames.AUTH_LOGIN,
          component: () => import('@/pages/auth/LoginPage.vue'),
        },
        {
          path: 'register',
          name: RouteNames.AUTH_REGISTER,
          component: () => import('@/pages/auth/RegisterPage.vue'),
        },
      ],
    },
    {
      path: '/onboarding/contexts',
      name: RouteNames.ONBOARDING_CONTEXTS,
      component: () => import('@/pages/onboarding/ContextSelectionPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/onboarding/create-management-company',
      name: RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY,
      component: () => import('@/pages/onboarding/CreateManagementCompanyPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/co/:companySlug',
      component: WorkspaceLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: RouteNames.COMPANY_HOME,
          redirect: (to) => ({ name: RouteNames.MANAGEMENT_CUSTOMERS, params: to.params }),
        },
        {
          path: 'customers',
          name: RouteNames.MANAGEMENT_CUSTOMERS,
          component: () => import('@/pages/management/CustomersListPage.vue'),
        },
        {
          path: 'customers/:customerSlug/dashboard',
          name: RouteNames.CUSTOMER_DASHBOARD,
          component: () => import('@/pages/customer/CustomerDashboardPage.vue'),
        },
        {
          path: 'customers/:customerSlug/profile',
          name: RouteNames.CUSTOMER_PROFILE,
          component: () => import('@/pages/customer/CustomerProfilePage.vue'),
        },
        {
          path: 'customers/:customerSlug/properties',
          name: RouteNames.CUSTOMER_PROPERTIES,
          component: () => import('@/pages/customer/CustomerPropertiesPage.vue'),
        },
        {
          path: 'customers/:customerSlug/properties/:propertySlug/dashboard',
          name: RouteNames.PROPERTY_DASHBOARD,
          component: () => import('@/pages/property/PropertyDashboardPage.vue'),
        },
        {
          path: 'customers/:customerSlug/properties/:propertySlug/profile',
          name: RouteNames.PROPERTY_PROFILE,
          component: () => import('@/pages/property/PropertyProfilePage.vue'),
        },
        {
          path: 'customers/:customerSlug/properties/:propertySlug/units',
          name: RouteNames.PROPERTY_UNITS,
          component: () => import('@/pages/property/PropertyUnitsPage.vue'),
        },
        {
          path: 'customers/:customerSlug/properties/:propertySlug/units/:unitSlug/dashboard',
          name: RouteNames.UNIT_DASHBOARD,
          component: () => import('@/pages/unit/UnitDashboardPage.vue'),
        },
        {
          path: 'customers/:customerSlug/properties/:propertySlug/units/:unitSlug/profile',
          name: RouteNames.UNIT_PROFILE,
          component: () => import('@/pages/unit/UnitProfilePage.vue'),
        },
        {
          path: 'customers/:customerSlug/properties/:propertySlug/units/:unitSlug/tenants',
          name: RouteNames.UNIT_TENANTS,
          component: () => import('@/pages/unit/UnitTenantsPage.vue'),
        },
        {
          path: 'residents',
          name: RouteNames.MANAGEMENT_RESIDENTS,
          component: () => import('@/pages/management/ResidentsListPage.vue'),
        },
        {
          path: 'residents/:residentIdCode/dashboard',
          name: RouteNames.RESIDENT_DASHBOARD,
          component: () => import('@/pages/resident/ResidentDashboardPage.vue'),
        },
        {
          path: 'residents/:residentIdCode/profile',
          name: RouteNames.RESIDENT_PROFILE,
          component: () => import('@/pages/resident/ResidentProfilePage.vue'),
        },
        {
          path: 'residents/:residentIdCode/units',
          name: RouteNames.RESIDENT_UNITS,
          component: () => import('@/pages/resident/ResidentUnitsPage.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: RouteNames.AUTH_LOGIN },
    },
  ],
})

applyRouterGuards(router)

export default router
