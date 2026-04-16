<script setup lang="ts">
defineProps<{
  title?: string
  message: string
  variant?: 'info' | 'success' | 'warning' | 'danger'
}>()
</script>

<template>
  <section class="page-alert" :data-variant="variant ?? 'info'" role="alert">
    <h2 v-if="title" class="page-alert-title">{{ title }}</h2>
    <p class="page-alert-message">{{ message }}</p>
  </section>
</template>

<style scoped>
.page-alert {
  border: 1px solid #dbe1ee;
  border-radius: 0.625rem;
  padding: 0.75rem 0.875rem;
  background: #eff6ff;
}

.page-alert[data-variant='success'] {
  background: #ecfdf3;
  border-color: #b7ebcd;
}

.page-alert[data-variant='warning'] {
  background: #fffaeb;
  border-color: #fde68a;
}

.page-alert[data-variant='danger'] {
  background: #fef2f2;
  border-color: #fecaca;
}

.page-alert-title {
  margin: 0;
  font-size: 1rem;
}

.page-alert-message {
  margin: 0.5rem 0 0;
}
</style>
