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
  border: 1px solid #1f5fd6;
  background: linear-gradient(180deg, #2a69de 0%, #1f5fd6 100%);
  color: #fff;
  border-radius: 0.625rem;
  padding: 0.625rem 0.9rem;
  cursor: pointer;
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.08);
}

.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
