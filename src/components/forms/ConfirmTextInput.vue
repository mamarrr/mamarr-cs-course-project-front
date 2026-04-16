<script setup lang="ts">
import { computed } from 'vue'

const modelValue = defineModel<string>({ required: true })

const props = withDefaults(
  defineProps<{
    expectedText: string
    label?: string
    disabled?: boolean
  }>(),
  {
    label: 'Confirmation text',
    disabled: false,
  },
)

const isMatch = computed(() => modelValue.value === props.expectedText)
</script>

<template>
  <label class="confirm-input">
    <span
      >{{ label }}: type <strong>{{ expectedText }}</strong></span
    >
    <input v-model="modelValue" type="text" :disabled="disabled" autocomplete="off" />
    <small :class="{ 'is-valid': isMatch }">
      {{ isMatch ? 'Confirmation text matches.' : 'Text does not match yet.' }}
    </small>
  </label>
</template>

<style scoped>
.confirm-input {
  display: grid;
  gap: 0.375rem;
}

.confirm-input input {
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  padding: 0.5rem 0.625rem;
}

.confirm-input small {
  color: #b91c1c;
}

.confirm-input small.is-valid {
  color: #166534;
}
</style>
