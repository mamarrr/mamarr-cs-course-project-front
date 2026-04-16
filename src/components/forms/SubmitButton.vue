<script setup lang="ts">
withDefaults(
  defineProps<{
    pending?: boolean
    disabled?: boolean
    label?: string
  }>(),
  {
    pending: false,
    disabled: false,
    label: 'Submit',
  },
)
</script>

<template>
  <button class="submit-button" type="submit" :disabled="pending || disabled">
    <span v-if="pending">Processing…</span>
    <span v-else>{{ label }}</span>
  </button>
</template>

<style scoped>
.submit-button {
  border: 1px solid #1d4ed8;
  background: #1d4ed8;
  color: #fff;
  border-radius: 0.5rem;
  padding: 0.625rem 0.875rem;
  cursor: pointer;
}

.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
