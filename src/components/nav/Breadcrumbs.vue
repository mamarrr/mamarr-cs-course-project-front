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
  gap: 0.75rem;
  flex-wrap: wrap;
  list-style: none;
  margin: 0;
  padding: 0;
}

.breadcrumbs-item {
  position: relative;
  color: #4b5563;
}

.breadcrumbs-item + .breadcrumbs-item::before {
  content: '/';
  margin-right: 0.75rem;
  color: #9ca3af;
}

.breadcrumbs-link {
  color: #1d4ed8;
  text-decoration: none;
}

.breadcrumbs-link:hover {
  text-decoration: underline;
}
</style>
