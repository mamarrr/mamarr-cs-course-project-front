<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useCustomerPropertiesStore } from '@/stores/customerProperties.store'
import { useNotifications } from '@/utils/notifications'

interface CreatePropertyForm {
  name: string
  addressLine: string
  city: string
  postalCode: string
  propertyTypeId: string
  notes: string
  isActive: boolean
}

const route = useRoute()
const customerPropertiesStore = useCustomerPropertiesStore()
const notifications = useNotifications()

const companySlug = computed(() =>
  typeof route.params.companySlug === 'string' ? route.params.companySlug : '',
)

const customerSlug = computed(() =>
  typeof route.params.customerSlug === 'string' ? route.params.customerSlug : '',
)

const form = reactive<CreatePropertyForm>({
  name: '',
  addressLine: '',
  city: '',
  postalCode: '',
  propertyTypeId: '',
  notes: '',
  isActive: true,
})

const localFieldErrors = reactive<Record<keyof CreatePropertyForm, string>>({
  name: '',
  addressLine: '',
  city: '',
  postalCode: '',
  propertyTypeId: '',
  notes: '',
  isActive: '',
})

const summaryError = computed(() => customerPropertiesStore.pageError)

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = customerPropertiesStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = customerPropertiesStore.fieldErrors[key.toLowerCase()]?.[0]
    if (lowered) {
      return lowered
    }
  }

  return ''
}

function validateForm(): boolean {
  localFieldErrors.name = form.name.trim() ? '' : 'Property name is required.'
  localFieldErrors.addressLine = form.addressLine.trim() ? '' : 'Address line is required.'
  localFieldErrors.city = form.city.trim() ? '' : 'City is required.'
  localFieldErrors.postalCode = form.postalCode.trim() ? '' : 'Postal code is required.'
  localFieldErrors.propertyTypeId = form.propertyTypeId.trim() ? '' : 'Property type is required.'
  localFieldErrors.notes = ''
  localFieldErrors.isActive = ''

  return Object.values(localFieldErrors).every((entry) => !entry)
}

function resetForm(): void {
  form.name = ''
  form.addressLine = ''
  form.city = ''
  form.postalCode = ''
  form.propertyTypeId = ''
  form.notes = ''
  form.isActive = true
}

async function loadProperties(): Promise<void> {
  if (!companySlug.value || !customerSlug.value) {
    return
  }

  const loaded = await customerPropertiesStore.loadProperties(companySlug.value, customerSlug.value)
  if (loaded && !form.propertyTypeId) {
    const firstOption = customerPropertiesStore.propertyTypeOptions[0]
    if (firstOption) {
      form.propertyTypeId = firstOption.id
    }
  }
}

async function submitCreate(): Promise<void> {
  customerPropertiesStore.clearPageError()

  if (!validateForm()) {
    customerPropertiesStore.pageError = 'Please fill in required property fields before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fill in required property fields.',
      variant: 'warning',
    })
    return
  }

  const created = await customerPropertiesStore.createProperty(
    companySlug.value,
    customerSlug.value,
    {
      name: form.name,
      addressLine: form.addressLine,
      city: form.city,
      postalCode: form.postalCode,
      propertyTypeId: form.propertyTypeId,
      notes: form.notes,
      isActive: form.isActive,
    },
  )

  if (!created) {
    notifications.pushToast({
      title: 'Property creation failed',
      message: customerPropertiesStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  resetForm()
  notifications.pushToast({
    title: 'Property created',
    message: 'The property has been added for this customer.',
    variant: 'success',
  })
}

onMounted(() => {
  void loadProperties()
})
</script>

<template>
  <section class="customer-page">
    <header>
      <h1>Customer Properties</h1>
      <p>Manage properties belonging to this customer.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Customer properties request error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <h2>Create property</h2>
      <form class="form-grid" @submit.prevent="submitCreate">
        <label>
          <span>Name *</span>
          <input
            v-model="form.name"
            :disabled="customerPropertiesStore.submitPending"
            type="text"
          />
          <small v-if="localFieldErrors.name || fieldErrorValue('name')" class="field-error">
            {{ localFieldErrors.name || fieldErrorValue('name') }}
          </small>
        </label>

        <label>
          <span>Address line *</span>
          <input
            v-model="form.addressLine"
            :disabled="customerPropertiesStore.submitPending"
            type="text"
          />
          <small
            v-if="localFieldErrors.addressLine || fieldErrorValue('addressLine')"
            class="field-error"
          >
            {{ localFieldErrors.addressLine || fieldErrorValue('addressLine') }}
          </small>
        </label>

        <label>
          <span>City *</span>
          <input
            v-model="form.city"
            :disabled="customerPropertiesStore.submitPending"
            type="text"
          />
          <small v-if="localFieldErrors.city || fieldErrorValue('city')" class="field-error">
            {{ localFieldErrors.city || fieldErrorValue('city') }}
          </small>
        </label>

        <label>
          <span>Postal code *</span>
          <input
            v-model="form.postalCode"
            :disabled="customerPropertiesStore.submitPending"
            type="text"
          />
          <small
            v-if="localFieldErrors.postalCode || fieldErrorValue('postalCode')"
            class="field-error"
          >
            {{ localFieldErrors.postalCode || fieldErrorValue('postalCode') }}
          </small>
        </label>

        <label>
          <span>Property type *</span>
          <select v-model="form.propertyTypeId" :disabled="customerPropertiesStore.submitPending">
            <option value="">Select property type</option>
            <option
              v-for="option in customerPropertiesStore.propertyTypeOptions"
              :key="option.id"
              :value="option.id"
            >
              {{ option.label }}
            </option>
          </select>
          <small
            v-if="localFieldErrors.propertyTypeId || fieldErrorValue('propertyTypeId')"
            class="field-error"
          >
            {{ localFieldErrors.propertyTypeId || fieldErrorValue('propertyTypeId') }}
          </small>
        </label>

        <label>
          <span>Notes</span>
          <textarea
            v-model="form.notes"
            :disabled="customerPropertiesStore.submitPending"
            rows="3"
          />
          <small v-if="fieldErrorValue('notes')" class="field-error">
            {{ fieldErrorValue('notes') }}
          </small>
        </label>

        <label class="checkbox-row">
          <input
            v-model="form.isActive"
            :disabled="customerPropertiesStore.submitPending"
            type="checkbox"
          />
          <span>Property is active</span>
        </label>

        <SubmitButton :pending="customerPropertiesStore.submitPending" label="Create property" />
      </form>
    </section>

    <section class="panel">
      <h2>Properties list</h2>

      <p v-if="customerPropertiesStore.isLoading" class="state-copy">Loading properties…</p>

      <p v-else-if="!customerPropertiesStore.items.length" class="state-copy">
        No properties yet. Create the first property using the form above.
      </p>

      <ul v-else class="list-grid">
        <li v-for="item in customerPropertiesStore.items" :key="item.slug" class="list-item">
          <div>
            <h3>{{ item.name }}</h3>
            <p>Slug: {{ item.slug }}</p>
            <p>{{ item.addressLine }} {{ item.city }} {{ item.postalCode }}</p>
            <p v-if="item.propertyTypeLabel">Type: {{ item.propertyTypeLabel }}</p>
            <p>Status: {{ item.isActive ? 'Active' : 'Inactive' }}</p>
          </div>

          <RouterLink
            :to="{
              name: RouteNames.PROPERTY_DASHBOARD,
              params: { companySlug, customerSlug, propertySlug: item.slug },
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
.customer-page {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.customer-page > header,
.customer-page > .page-alert {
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
select,
textarea {
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  padding: 0.625rem 0.75rem;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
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
  .customer-page {
    grid-template-columns: 1fr;
  }

  .list-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
