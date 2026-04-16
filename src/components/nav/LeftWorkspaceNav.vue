<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { RouteNames } from '@/router/routeNames'
import type { RouteContext } from '@/utils/routeContext'

const props = defineProps<{
  context: RouteContext
}>()

type NavItem = {
  label: string
  routeName: string
  params: Record<string, string>
  activeRouteNames: string[]
}

const route = useRoute()

const navItems = computed<NavItem[]>(() => {
  const { companySlug, customerSlug, propertySlug, unitSlug, residentIdCode } = props.context

  if (!companySlug) {
    return []
  }

  if (residentIdCode) {
    return [
      {
        label: 'Dashboard',
        routeName: RouteNames.RESIDENT_DASHBOARD,
        params: { companySlug, residentIdCode },
        activeRouteNames: [RouteNames.RESIDENT_DASHBOARD],
      },
      {
        label: 'Details',
        routeName: RouteNames.RESIDENT_PROFILE,
        params: { companySlug, residentIdCode },
        activeRouteNames: [RouteNames.RESIDENT_PROFILE],
      },
      {
        label: 'Units',
        routeName: RouteNames.RESIDENT_UNITS,
        params: { companySlug, residentIdCode },
        activeRouteNames: [RouteNames.RESIDENT_UNITS],
      },
    ]
  }

  if (unitSlug && customerSlug && propertySlug) {
    return [
      {
        label: 'Profile',
        routeName: RouteNames.UNIT_PROFILE,
        params: { companySlug, customerSlug, propertySlug, unitSlug },
        activeRouteNames: [RouteNames.UNIT_DASHBOARD, RouteNames.UNIT_PROFILE],
      },
      {
        label: 'Tenants',
        routeName: RouteNames.UNIT_TENANTS,
        params: { companySlug, customerSlug, propertySlug, unitSlug },
        activeRouteNames: [RouteNames.UNIT_TENANTS],
      },
    ]
  }

  if (propertySlug && customerSlug) {
    return [
      {
        label: 'Units',
        routeName: RouteNames.PROPERTY_UNITS,
        params: { companySlug, customerSlug, propertySlug },
        activeRouteNames: [RouteNames.PROPERTY_UNITS],
      },
      {
        label: 'Profile',
        routeName: RouteNames.PROPERTY_PROFILE,
        params: { companySlug, customerSlug, propertySlug },
        activeRouteNames: [RouteNames.PROPERTY_DASHBOARD, RouteNames.PROPERTY_PROFILE],
      },
    ]
  }

  if (customerSlug) {
    return [
      {
        label: 'Properties',
        routeName: RouteNames.CUSTOMER_PROPERTIES,
        params: { companySlug, customerSlug },
        activeRouteNames: [RouteNames.CUSTOMER_PROPERTIES],
      },
      {
        label: 'Profile',
        routeName: RouteNames.CUSTOMER_PROFILE,
        params: { companySlug, customerSlug },
        activeRouteNames: [RouteNames.CUSTOMER_DASHBOARD, RouteNames.CUSTOMER_PROFILE],
      },
    ]
  }

  return [
    {
      label: 'Customers',
      routeName: RouteNames.MANAGEMENT_CUSTOMERS,
      params: { companySlug },
      activeRouteNames: [RouteNames.MANAGEMENT_CUSTOMERS],
    },
    {
      label: 'Residents',
      routeName: RouteNames.MANAGEMENT_RESIDENTS,
      params: { companySlug },
      activeRouteNames: [RouteNames.MANAGEMENT_RESIDENTS],
    },
  ]
})
</script>

<template>
  <nav class="left-nav">
    <RouterLink
      v-for="item in navItems"
      :key="item.routeName"
      :to="{ name: item.routeName, params: item.params }"
      class="left-nav-item"
      :class="{ 'left-nav-item--active': item.activeRouteNames.includes(String(route.name ?? '')) }"
    >
      {{ item.label }}
    </RouterLink>
  </nav>
</template>

<style scoped>
.left-nav {
  display: grid;
  gap: 0.5rem;
}

.left-nav-item {
  display: block;
  border: 1px solid #dbe1ee;
  border-radius: 0.5rem;
  padding: 0.625rem 0.75rem;
  text-decoration: none;
  color: #1f2937;
  font-weight: 500;
}

.left-nav-item--active {
  background: #eef3ff;
  border-color: #9ab1ff;
}
</style>
