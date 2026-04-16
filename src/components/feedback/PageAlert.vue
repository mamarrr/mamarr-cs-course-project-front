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
  border: 1px solid #c7d9fb;
  border-radius: 0.75rem;
  padding: 0.8rem 0.9rem;
  background: #eef4ff;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.05);
}

.page-alert[data-variant='success'] {
  background: #edfbf2;
  border-color: #b4e8c8;
}

.page-alert[data-variant='warning'] {
  background: #fff9eb;
  border-color: #f5db9b;
}

.page-alert[data-variant='danger'] {
  background: #fef3f3;
  border-color: #f5bcbc;
}

.page-alert-title {
  margin: 0;
  font-size: 0.97rem;
}

.page-alert-message {
  margin: 0.4rem 0 0;
  color: #46526a;
}
</style>
