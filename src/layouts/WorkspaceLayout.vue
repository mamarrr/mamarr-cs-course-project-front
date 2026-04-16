<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import LeftWorkspaceNav from '@/components/nav/LeftWorkspaceNav.vue'
import Breadcrumbs from '@/components/nav/Breadcrumbs.vue'
import PageAlert from '@/components/feedback/PageAlert.vue'
import { useRouteContext } from '@/utils/routeContext'
import { useContextStore } from '@/stores/context.store'
import { RouteNames } from '@/router/routeNames'

const route = useRoute()
const contextStore = useContextStore()
const routeContext = computed(() => useRouteContext(route))

watch(
  routeContext,
  (value) => {
    contextStore.syncRouteContext(value)
  },
  { immediate: true },
)

const selectedContextLabel = computed(() => {
  const selected = contextStore.selectedContext
  if (selected) {
    return `${selected.displayName} (${selected.companySlug})`
  }

  return routeContext.value.companySlug ?? 'n/a'
})

const hierarchyLabel = computed(() => {
  const parts: string[] = ['Management']

  if (routeContext.value.customerSlug) {
    parts.push(`Customer ${routeContext.value.customerSlug}`)
  }

  if (routeContext.value.propertySlug) {
    parts.push(`Property ${routeContext.value.propertySlug}`)
  }

  if (routeContext.value.unitSlug) {
    parts.push(`Unit ${routeContext.value.unitSlug}`)
  }

  if (routeContext.value.residentIdCode) {
    parts.push(`Resident ${routeContext.value.residentIdCode}`)
  }

  if (route.name === RouteNames.MANAGEMENT_CUSTOMERS) {
    parts.push('Customers')
  } else if (route.name === RouteNames.MANAGEMENT_RESIDENTS) {
    parts.push('Residents')
  }

  return parts.join(' / ')
})

const pageAlert = computed(() => {
  if (!route.meta.unavailable) {
    return null
  }

  return {
    title: 'Unavailable',
    message: 'This area is not yet backed by an API endpoint.',
    variant: 'warning' as const,
  }
})
</script>

<template>
  <div class="workspace-layout">
    <aside class="workspace-side">
      <LeftWorkspaceNav :context="routeContext" />
    </aside>

    <section class="workspace-main">
      <header class="workspace-header">
        <div class="workspace-context-grid">
          <div class="workspace-context">
            <span class="workspace-context-label">Management company</span>
            <strong>{{ selectedContextLabel }}</strong>
          </div>
          <div class="workspace-context">
            <span class="workspace-context-label">Hierarchy</span>
            <strong>{{ hierarchyLabel }}</strong>
          </div>
        </div>
        <Breadcrumbs :context="routeContext" />
      </header>

      <PageAlert
        v-if="pageAlert"
        :title="pageAlert.title"
        :message="pageAlert.message"
        :variant="pageAlert.variant"
      />

      <main class="workspace-content-region">
        <RouterView />
      </main>
    </section>
  </div>
</template>

<style scoped>
.workspace-layout {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 240px 1fr;
  background: #f8f9fc;
}

.workspace-side {
  border-right: 1px solid #dbe1ee;
  background: #ffffff;
  padding: 1rem;
}

.workspace-main {
  padding: 1rem;
  display: grid;
  gap: 1rem;
  align-content: start;
}

.workspace-header {
  display: grid;
  gap: 0.5rem;
}

.workspace-context-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.workspace-context {
  border: 1px solid #dbe1ee;
  border-radius: 0.625rem;
  background: #ffffff;
  padding: 0.625rem 0.75rem;
  display: grid;
  gap: 0.2rem;
}

.workspace-context-label {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.workspace-content-region {
  border: 1px solid #dbe1ee;
  border-radius: 0.75rem;
  background: #ffffff;
  padding: 1rem;
  min-height: 240px;
}

@media (max-width: 900px) {
  .workspace-layout {
    grid-template-columns: 1fr;
  }

  .workspace-side {
    border-right: none;
    border-bottom: 1px solid #dbe1ee;
  }

  .workspace-context-grid {
    grid-template-columns: 1fr;
  }
}
</style>
