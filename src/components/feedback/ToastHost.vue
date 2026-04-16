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
  right: 1.1rem;
  bottom: 1.1rem;
  display: grid;
  gap: 0.625rem;
  z-index: 80;
}

.toast-item {
  min-width: 260px;
  max-width: 360px;
  border: 1px solid #d3dded;
  border-radius: 0.75rem;
  padding: 0.7rem 0.8rem;
  background: #ffffff;
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  box-shadow: 0 10px 24px rgba(16, 24, 40, 0.12);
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

.toast-copy strong {
  color: #1e2a3f;
}

.toast-copy p {
  margin: 0.25rem 0 0;
  color: #4f5b72;
}

.toast-close {
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 1.125rem;
  line-height: 1;
  color: #5f6b82;
}
</style>
