<script setup lang="ts">
const props = defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <section class="placeholder-page">
    <h1>{{ props.title }}</h1>
    <p>
      {{ props.description ?? 'Scaffolded page placeholder for upcoming implementation phases.' }}
    </p>
  </section>
</template>

<style scoped>
.placeholder-page {
  border: 1px solid #dbe1ee;
  border-radius: 0.75rem;
  padding: 1rem;
  background: #ffffff;
}

.placeholder-page h1 {
  margin: 0;
  font-size: 1.25rem;
}

.placeholder-page p {
  margin: 0.625rem 0 0;
  color: #4b5563;
}
</style>
