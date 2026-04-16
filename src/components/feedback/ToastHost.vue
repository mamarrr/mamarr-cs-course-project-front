<script setup lang="ts">
import { computed } from 'vue'
import { useNotifications } from '@/utils/notifications'

const notifications = useNotifications()
const toasts = computed(() => notifications.toasts.value)
</script>

<template>
  <aside class="toast-host" aria-live="polite">
    <article
      v-for="toast in toasts"
      :key="toast.id"
      class="toast-item"
      :data-variant="toast.variant"
    >
      <div class="toast-copy">
        <strong v-if="toast.title">{{ toast.title }}</strong>
        <p>{{ toast.message }}</p>
      </div>
      <button type="button" class="toast-close" @click="notifications.removeToast(toast.id)">
        ×
      </button>
    </article>
  </aside>
</template>

<style scoped>
.toast-host {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  display: grid;
  gap: 0.625rem;
  z-index: 50;
}

.toast-item {
  min-width: 260px;
  max-width: 360px;
  border: 1px solid #dbe1ee;
  border-radius: 0.5rem;
  padding: 0.625rem 0.75rem;
  background: #ffffff;
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
}

.toast-item[data-variant='success'] {
  border-color: #86efac;
}

.toast-item[data-variant='warning'] {
  border-color: #fde68a;
}

.toast-item[data-variant='danger'] {
  border-color: #fca5a5;
}

.toast-copy p {
  margin: 0.25rem 0 0;
}

.toast-close {
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
}
</style>
