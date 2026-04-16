<script setup lang="ts">
defineOptions({ name: 'WorkspaceBreadcrumbs' })

import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { buildBreadcrumbs, type RouteContext } from '@/utils/routeContext'

const props = defineProps<{
  context: RouteContext
}>()

const route = useRoute()

const items = computed(() =>
  buildBreadcrumbs(props.context, typeof route.name === 'string' ? route.name : null),
)
</script>

<template>
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <ol class="breadcrumbs-list">
      <li v-for="(item, index) in items" :key="`${item.label}-${index}`" class="breadcrumbs-item">
        <RouterLink
          v-if="item.routeName"
          :to="{ name: item.routeName, params: item.params }"
          class="breadcrumbs-link"
        >
          {{ item.label }}
        </RouterLink>
        <span v-else>{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.breadcrumbs-list {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  list-style: none;
  margin: 0;
  padding: 0;
}

.breadcrumbs-item {
  position: relative;
  color: #5f6b82;
  border: 1px solid #d9e2f0;
  border-radius: 999px;
  background: #fff;
  padding: 0.25rem 0.55rem;
  font-size: 0.82rem;
}

.breadcrumbs-item + .breadcrumbs-item::before {
  content: '';
  margin-right: 0;
}

.breadcrumbs-link {
  color: #1f5fd6;
  text-decoration: none;
}

.breadcrumbs-link:hover {
  text-decoration: underline;
}
</style>
