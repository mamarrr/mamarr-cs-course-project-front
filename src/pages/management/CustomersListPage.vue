<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useCustomersStore } from '@/stores/customers.store'
import { useNotifications } from '@/utils/notifications'

interface CreateCustomerForm {
  name: string
  registryCode: string
  billingEmail: string
  billingAddress: string
  phone: string
}

const route = useRoute()
const customersStore = useCustomersStore()
const notifications = useNotifications()

const companySlug = computed(() =>
  typeof route.params.companySlug === 'string' ? route.params.companySlug : '',
)

const form = reactive<CreateCustomerForm>({
  name: '',
  registryCode: '',
  billingEmail: '',
  billingAddress: '',
  phone: '',
})

const localFieldErrors = reactive<Record<keyof CreateCustomerForm, string>>({
  name: '',
  registryCode: '',
  billingEmail: '',
  billingAddress: '',
  phone: '',
})

const summaryError = computed(() => customersStore.pageError)

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = customersStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = customersStore.fieldErrors[key.toLowerCase()]?.[0]
    if (lowered) {
      return lowered
    }
  }

  return ''
}

function validateForm(): boolean {
  localFieldErrors.name = form.name.trim() ? '' : 'Name is required.'
  localFieldErrors.registryCode = form.registryCode.trim() ? '' : 'Registry code is required.'
  localFieldErrors.billingEmail = ''
  localFieldErrors.billingAddress = ''
  localFieldErrors.phone = ''

  return Object.values(localFieldErrors).every((entry) => !entry)
}

function resetForm(): void {
  form.name = ''
  form.registryCode = ''
  form.billingEmail = ''
  form.billingAddress = ''
  form.phone = ''
}

async function loadCustomers(): Promise<void> {
  if (!companySlug.value) {
    return
  }

  await customersStore.loadCustomers(companySlug.value)
}

async function submitCreate(): Promise<void> {
  customersStore.clearPageError()

  if (!validateForm()) {
    customersStore.pageError = 'Please fill in required customer fields before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fill in required customer fields.',
      variant: 'warning',
    })
    return
  }

  const created = await customersStore.createCustomer(companySlug.value, {
    name: form.name,
    registryCode: form.registryCode,
    billingEmail: form.billingEmail,
    billingAddress: form.billingAddress,
    phone: form.phone,
  })

  if (!created) {
    notifications.pushToast({
      title: 'Customer creation failed',
      message: customersStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  resetForm()
  notifications.pushToast({
    title: 'Customer created',
    message: 'The customer has been added to this management workspace.',
    variant: 'success',
  })
}

onMounted(() => {
  void loadCustomers()
})
</script>

<template>
  <section class="management-page">
    <header>
      <h1>Customers</h1>
      <p>Manage customer organizations in this company workspace.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Customer request error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <h2>Create customer</h2>
      <form class="form-grid" @submit.prevent="submitCreate">
        <label>
          <span>Name *</span>
          <input v-model="form.name" :disabled="customersStore.submitPending" type="text" />
          <small v-if="localFieldErrors.name || fieldErrorValue('name')" class="field-error">
            {{ localFieldErrors.name || fieldErrorValue('name') }}
          </small>
        </label>

        <label>
          <span>Registry code *</span>
          <input v-model="form.registryCode" :disabled="customersStore.submitPending" type="text" />
          <small
            v-if="localFieldErrors.registryCode || fieldErrorValue('registryCode')"
            class="field-error"
          >
            {{ localFieldErrors.registryCode || fieldErrorValue('registryCode') }}
          </small>
        </label>

        <label>
          <span>Billing email</span>
          <input
            v-model="form.billingEmail"
            :disabled="customersStore.submitPending"
            type="email"
          />
          <small v-if="fieldErrorValue('billingEmail')" class="field-error">
            {{ fieldErrorValue('billingEmail') }}
          </small>
        </label>

        <label>
          <span>Billing address</span>
          <input
            v-model="form.billingAddress"
            :disabled="customersStore.submitPending"
            type="text"
          />
          <small v-if="fieldErrorValue('billingAddress')" class="field-error">
            {{ fieldErrorValue('billingAddress') }}
          </small>
        </label>

        <label>
          <span>Phone</span>
          <input v-model="form.phone" :disabled="customersStore.submitPending" type="tel" />
          <small v-if="fieldErrorValue('phone')" class="field-error">
            {{ fieldErrorValue('phone') }}
          </small>
        </label>

        <SubmitButton :pending="customersStore.submitPending" label="Create customer" />
      </form>
    </section>

    <section class="panel">
      <h2>Customers list</h2>

      <p v-if="customersStore.isLoading" class="state-copy">Loading customers…</p>

      <p v-else-if="!customersStore.items.length" class="state-copy">
        No customers yet. Create the first customer using the form above.
      </p>

      <ul v-else class="list-grid">
        <li v-for="item in customersStore.items" :key="item.slug" class="list-item">
          <div>
            <h3>{{ item.name }}</h3>
            <p>Slug: {{ item.slug }}</p>
            <p v-if="item.registryCode">Registry: {{ item.registryCode }}</p>
          </div>

          <RouterLink
            :to="{
              name: RouteNames.CUSTOMER_DASHBOARD,
              params: { companySlug, customerSlug: item.slug },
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
.management-page {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.management-page > header,
.management-page > .page-alert {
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

input {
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
  .management-page {
    grid-template-columns: 1fr;
  }

  .list-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
