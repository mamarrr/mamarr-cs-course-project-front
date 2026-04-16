<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { usePropertyUnitsStore } from '@/stores/propertyUnits.store'
import { useNotifications } from '@/utils/notifications'

interface CreateUnitForm {
  unitNr: string
  floorNr: string
  sizeM2: string
  notes: string
}

const route = useRoute()
const propertyUnitsStore = usePropertyUnitsStore()
const notifications = useNotifications()

const companySlug = computed(() =>
  typeof route.params.companySlug === 'string' ? route.params.companySlug : '',
)

const customerSlug = computed(() =>
  typeof route.params.customerSlug === 'string' ? route.params.customerSlug : '',
)

const propertySlug = computed(() =>
  typeof route.params.propertySlug === 'string' ? route.params.propertySlug : '',
)

const form = reactive<CreateUnitForm>({
  unitNr: '',
  floorNr: '',
  sizeM2: '',
  notes: '',
})

const localFieldErrors = reactive<Record<keyof CreateUnitForm, string>>({
  unitNr: '',
  floorNr: '',
  sizeM2: '',
  notes: '',
})

const summaryError = computed(() => propertyUnitsStore.pageError)

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = propertyUnitsStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = propertyUnitsStore.fieldErrors[key.toLowerCase()]?.[0]
    if (lowered) {
      return lowered
    }
  }

  return ''
}

function validateIntegerInput(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) {
    return true
  }

  return /^-?\d+$/.test(trimmed)
}

function validateNumberInput(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) {
    return true
  }

  return !Number.isNaN(Number(trimmed))
}

function validateForm(): boolean {
  localFieldErrors.unitNr = form.unitNr.trim() ? '' : 'Unit number is required.'
  localFieldErrors.floorNr = validateIntegerInput(form.floorNr)
    ? ''
    : 'Floor number must be a whole number.'
  localFieldErrors.sizeM2 = validateNumberInput(form.sizeM2) ? '' : 'Size must be a valid number.'
  localFieldErrors.notes = ''

  return Object.values(localFieldErrors).every((entry) => !entry)
}

function resetForm(): void {
  form.unitNr = ''
  form.floorNr = ''
  form.sizeM2 = ''
  form.notes = ''
}

async function loadUnits(): Promise<void> {
  if (!companySlug.value || !customerSlug.value || !propertySlug.value) {
    return
  }

  await propertyUnitsStore.loadUnits(companySlug.value, customerSlug.value, propertySlug.value)
}

async function submitCreate(): Promise<void> {
  propertyUnitsStore.clearPageError()

  if (!validateForm()) {
    propertyUnitsStore.pageError = 'Please fix unit form validation errors before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fix unit form validation errors before submitting.',
      variant: 'warning',
    })
    return
  }

  const created = await propertyUnitsStore.createUnit(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    {
      unitNr: form.unitNr,
      floorNr: form.floorNr,
      sizeM2: form.sizeM2,
      notes: form.notes,
    },
  )

  if (!created) {
    notifications.pushToast({
      title: 'Unit creation failed',
      message: propertyUnitsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  resetForm()
  notifications.pushToast({
    title: 'Unit created',
    message: 'The unit has been added for this property.',
    variant: 'success',
  })
}

onMounted(() => {
  void loadUnits()
})
</script>

<template>
  <section class="property-page">
    <header>
      <h1>Property Units</h1>
      <p>Manage units belonging to this property.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Property units request error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <h2>Create unit</h2>
      <form class="form-grid" @submit.prevent="submitCreate">
        <label>
          <span>Unit number *</span>
          <input v-model="form.unitNr" :disabled="propertyUnitsStore.submitPending" type="text" />
          <small v-if="localFieldErrors.unitNr || fieldErrorValue('unitNr')" class="field-error">
            {{ localFieldErrors.unitNr || fieldErrorValue('unitNr') }}
          </small>
        </label>

        <label>
          <span>Floor number</span>
          <input v-model="form.floorNr" :disabled="propertyUnitsStore.submitPending" type="text" />
          <small v-if="localFieldErrors.floorNr || fieldErrorValue('floorNr')" class="field-error">
            {{ localFieldErrors.floorNr || fieldErrorValue('floorNr') }}
          </small>
        </label>

        <label>
          <span>Size (m²)</span>
          <input v-model="form.sizeM2" :disabled="propertyUnitsStore.submitPending" type="text" />
          <small v-if="localFieldErrors.sizeM2 || fieldErrorValue('sizeM2')" class="field-error">
            {{ localFieldErrors.sizeM2 || fieldErrorValue('sizeM2') }}
          </small>
        </label>

        <label>
          <span>Notes</span>
          <textarea v-model="form.notes" :disabled="propertyUnitsStore.submitPending" rows="3" />
          <small v-if="fieldErrorValue('notes')" class="field-error">
            {{ fieldErrorValue('notes') }}
          </small>
        </label>

        <SubmitButton :pending="propertyUnitsStore.submitPending" label="Create unit" />
      </form>
    </section>

    <section class="panel">
      <h2>Units list</h2>

      <p v-if="propertyUnitsStore.isLoading" class="state-copy">Loading units…</p>

      <p v-else-if="!propertyUnitsStore.items.length" class="state-copy">
        No units yet. Create the first unit using the form above.
      </p>

      <ul v-else class="list-grid">
        <li v-for="item in propertyUnitsStore.items" :key="item.slug" class="list-item">
          <div>
            <h3>Unit {{ item.unitNr }}</h3>
            <p>Slug: {{ item.slug }}</p>
            <p v-if="item.floorNr !== null">Floor: {{ item.floorNr }}</p>
            <p v-if="item.sizeM2 !== null">Size: {{ item.sizeM2 }} m²</p>
          </div>

          <RouterLink
            :to="{
              name: RouteNames.UNIT_DASHBOARD,
              params: { companySlug, customerSlug, propertySlug, unitSlug: item.slug },
            }"
            class="open-link"
          >
            Open dashboard
          </RouterLink>
        </li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
.property-page {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.property-page > header,
.property-page > .page-alert {
  grid-column: 1 / -1;
}

h1,
h2,
h3 {
  margin: 0;
}

header p {
  margin: 0.375rem 0 0;
  color: #4b5563;
}

.panel {
  border: 1px solid #dbe1ee;
  border-radius: 0.625rem;
  padding: 0.875rem;
  display: grid;
  gap: 0.75rem;
}

.form-grid {
  display: grid;
  gap: 0.75rem;
}

label {
  display: grid;
  gap: 0.375rem;
}

input,
textarea {
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  padding: 0.625rem 0.75rem;
}

.field-error {
  color: #b91c1c;
}

.state-copy {
  margin: 0;
  color: #374151;
}

.list-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.75rem;
}

.list-item {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.list-item p {
  margin: 0.25rem 0 0;
  color: #4b5563;
}

.open-link {
  text-decoration: none;
  border: 1px solid #93c5fd;
  background: #eff6ff;
  color: #1e40af;
  border-radius: 0.5rem;
  padding: 0.45rem 0.625rem;
  white-space: nowrap;
}

@media (max-width: 760px) {
  .property-page {
    grid-template-columns: 1fr;
  }

  .list-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
