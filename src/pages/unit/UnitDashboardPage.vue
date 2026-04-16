<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import { useUnitWorkspaceStore } from '@/stores/unitWorkspace.store'

const route = useRoute()
const unitWorkspaceStore = useUnitWorkspaceStore()

const companySlug = computed(() =>
  typeof route.params.companySlug === 'string' ? route.params.companySlug : '',
)

const customerSlug = computed(() =>
  typeof route.params.customerSlug === 'string' ? route.params.customerSlug : '',
)

const propertySlug = computed(() =>
  typeof route.params.propertySlug === 'string' ? route.params.propertySlug : '',
)

const unitSlug = computed(() =>
  typeof route.params.unitSlug === 'string' ? route.params.unitSlug : '',
)

const summaryError = computed(() => unitWorkspaceStore.pageError)
const dashboard = computed(() => unitWorkspaceStore.dashboard)

async function loadDashboard(): Promise<void> {
  if (!companySlug.value || !customerSlug.value || !propertySlug.value || !unitSlug.value) {
    return
  }

  await unitWorkspaceStore.loadDashboard(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
  )
}

onMounted(() => {
  void loadDashboard()
})
</script>

<template>
  <section class="unit-page">
    <header>
      <h1>Unit Dashboard</h1>
      <p>
        Overview for unit <strong>{{ unitSlug }}</strong
        >.
      </p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Unit dashboard error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <p v-if="unitWorkspaceStore.isLoading" class="state-copy">Loading dashboard…</p>

      <template v-else-if="dashboard">
        <div class="stats-grid">
          <article class="stats-item">
            <h2>Title</h2>
            <p>{{ dashboard.title || '—' }}</p>
          </article>
          <article class="stats-item">
            <h2>Section</h2>
            <p>{{ dashboard.sectionLabel || '—' }}</p>
          </article>
          <article class="stats-item">
            <h2>Widgets count</h2>
            <p>{{ dashboard.widgets.length }}</p>
          </article>
        </div>

        <div class="widgets-block">
          <h2>Widgets</h2>
          <p v-if="!dashboard.widgets.length" class="state-copy">No widgets returned by API.</p>
          <ul v-else>
            <li v-for="widget in dashboard.widgets" :key="widget">{{ widget }}</li>
          </ul>
        </div>
      </template>

      <p v-else class="state-copy">Dashboard data is not available.</p>
    </section>
  </section>
</template>

<style scoped>
.unit-page {
  display: grid;
  gap: 1rem;
}

h1,
h2 {
  margin: 0;
}

header p {
  margin: 0.375rem 0 0;
  color: #4b5563;
}

.panel {
  border: 1px solid #dbe1ee;
  border-radius: 0.625rem;
  padding: 0.875rem;
  display: grid;
  gap: 0.875rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

.stats-item {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 0.625rem;
}

.stats-item p {
  margin: 0.375rem 0 0;
  color: #1f2937;
}

.widgets-block ul {
  margin: 0.5rem 0 0;
  padding-left: 1rem;
}

.state-copy {
  margin: 0;
  color: #4b5563;
}

@media (max-width: 760px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
