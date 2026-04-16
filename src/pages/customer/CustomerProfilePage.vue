<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import ConfirmTextInput from '@/components/forms/ConfirmTextInput.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useCustomerWorkspaceStore } from '@/stores/customerWorkspace.store'
import { useNotifications } from '@/utils/notifications'

interface CustomerProfileForm {
  name: string
  registryCode: string
  billingEmail: string
  billingAddress: string
  phone: string
  isActive: boolean
}

const route = useRoute()
const router = useRouter()
const customerWorkspaceStore = useCustomerWorkspaceStore()
const notifications = useNotifications()

const companySlug = computed(() =>
  typeof route.params.companySlug === 'string' ? route.params.companySlug : '',
)

const customerSlug = computed(() =>
  typeof route.params.customerSlug === 'string' ? route.params.customerSlug : '',
)

const form = reactive<CustomerProfileForm>({
  name: '',
  registryCode: '',
  billingEmail: '',
  billingAddress: '',
  phone: '',
  isActive: true,
})

const localFieldErrors = reactive<Record<keyof CustomerProfileForm, string>>({
  name: '',
  registryCode: '',
  billingEmail: '',
  billingAddress: '',
  phone: '',
  isActive: '',
})

const deleteConfirmation = ref('')

const summaryError = computed(() => customerWorkspaceStore.pageError)
const profile = computed(() => customerWorkspaceStore.profile)

const expectedDeleteText = computed(() => form.name.trim())
const isDeleteTextMatch = computed(() => deleteConfirmation.value === expectedDeleteText.value)

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = customerWorkspaceStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = customerWorkspaceStore.fieldErrors[key.toLowerCase()]?.[0]
    if (lowered) {
      return lowered
    }
  }

  return ''
}

function validateUpdateForm(): boolean {
  localFieldErrors.name = form.name.trim() ? '' : 'Name is required.'
  localFieldErrors.registryCode = form.registryCode.trim() ? '' : 'Registry code is required.'
  localFieldErrors.billingEmail = ''
  localFieldErrors.billingAddress = ''
  localFieldErrors.phone = ''
  localFieldErrors.isActive = ''

  return Object.values(localFieldErrors).every((entry) => !entry)
}

function fillFormFromProfile(): void {
  if (!profile.value) {
    return
  }

  form.name = profile.value.name
  form.registryCode = profile.value.registryCode
  form.billingEmail = profile.value.billingEmail
  form.billingAddress = profile.value.billingAddress
  form.phone = profile.value.phone
  form.isActive = profile.value.isActive
}

async function loadProfile(): Promise<void> {
  if (!companySlug.value || !customerSlug.value) {
    return
  }

  const loaded = await customerWorkspaceStore.loadProfile(companySlug.value, customerSlug.value)
  if (loaded) {
    fillFormFromProfile()
  }
}

async function submitUpdate(): Promise<void> {
  customerWorkspaceStore.clearPageError()

  if (!validateUpdateForm()) {
    customerWorkspaceStore.pageError =
      'Please fill in required customer profile fields before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fill in required customer profile fields.',
      variant: 'warning',
    })
    return
  }

  const updated = await customerWorkspaceStore.updateProfile(
    companySlug.value,
    customerSlug.value,
    {
      name: form.name,
      registryCode: form.registryCode,
      billingEmail: form.billingEmail,
      billingAddress: form.billingAddress,
      phone: form.phone,
      isActive: form.isActive,
    },
  )

  if (!updated) {
    notifications.pushToast({
      title: 'Customer profile update failed',
      message: customerWorkspaceStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  fillFormFromProfile()
  notifications.pushToast({
    title: 'Customer profile updated',
    message: 'Customer profile changes were saved.',
    variant: 'success',
  })
}

async function submitDelete(): Promise<void> {
  customerWorkspaceStore.clearPageError()

  if (!isDeleteTextMatch.value) {
    notifications.pushToast({
      title: 'Delete confirmation mismatch',
      message: 'Type the exact customer name to confirm deletion.',
      variant: 'warning',
    })
    return
  }

  const deleted = await customerWorkspaceStore.deleteProfile(
    companySlug.value,
    customerSlug.value,
    deleteConfirmation.value,
  )

  if (!deleted) {
    notifications.pushToast({
      title: 'Customer deletion failed',
      message: customerWorkspaceStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  notifications.pushToast({
    title: 'Customer deleted',
    message: 'The customer profile was removed.',
    variant: 'success',
  })

  await router.push({
    name: RouteNames.MANAGEMENT_CUSTOMERS,
    params: { companySlug: companySlug.value },
  })
}

onMounted(() => {
  void loadProfile()
})
</script>

<template>
  <section class="customer-page">
    <header>
      <h1>Customer Profile</h1>
      <p>Review, update, or delete this customer profile.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Customer profile request error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <h2>Update profile</h2>

      <p v-if="customerWorkspaceStore.isLoading" class="state-copy">Loading profile…</p>

      <form v-else class="form-grid" @submit.prevent="submitUpdate">
        <label>
          <span>Name *</span>
          <input v-model="form.name" :disabled="customerWorkspaceStore.submitPending" type="text" />
          <small v-if="localFieldErrors.name || fieldErrorValue('name')" class="field-error">
            {{ localFieldErrors.name || fieldErrorValue('name') }}
          </small>
        </label>

        <label>
          <span>Registry code *</span>
          <input
            v-model="form.registryCode"
            :disabled="customerWorkspaceStore.submitPending"
            type="text"
          />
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
            :disabled="customerWorkspaceStore.submitPending"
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
            :disabled="customerWorkspaceStore.submitPending"
            type="text"
          />
          <small v-if="fieldErrorValue('billingAddress')" class="field-error">
            {{ fieldErrorValue('billingAddress') }}
          </small>
        </label>

        <label>
          <span>Phone</span>
          <input v-model="form.phone" :disabled="customerWorkspaceStore.submitPending" type="tel" />
          <small v-if="fieldErrorValue('phone')" class="field-error">
            {{ fieldErrorValue('phone') }}
          </small>
        </label>

        <label class="checkbox-row">
          <input
            v-model="form.isActive"
            :disabled="customerWorkspaceStore.submitPending"
            type="checkbox"
          />
          <span>Customer is active</span>
        </label>

        <SubmitButton :pending="customerWorkspaceStore.submitPending" label="Save profile" />
      </form>
    </section>

    <section class="panel panel-danger">
      <h2>Delete customer profile</h2>
      <p class="state-copy">
        This action permanently deletes the customer profile. To confirm, type the exact customer
        name.
      </p>

      <form class="form-grid" @submit.prevent="submitDelete">
        <ConfirmTextInput
          v-model="deleteConfirmation"
          :expected-text="expectedDeleteText"
          :disabled="customerWorkspaceStore.submitPending"
          label="Confirmation name"
        />

        <small v-if="fieldErrorValue('confirmationName')" class="field-error">
          {{ fieldErrorValue('confirmationName') }}
        </small>

        <SubmitButton
          :pending="customerWorkspaceStore.submitPending"
          :disabled="!isDeleteTextMatch"
          label="Delete customer"
        />
      </form>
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
.customer-page > .page-alert,
.customer-page > .panel:first-of-type {
  grid-column: 1 / -1;
}

h1,
h2 {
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

.panel-danger {
  border-color: #fca5a5;
  background: #fff7f7;
}

.form-grid {
  display: grid;
  gap: 0.75rem;
}

label {
  display: grid;
  gap: 0.375rem;
}

input[type='text'],
input[type='email'],
input[type='tel'] {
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
  color: #4b5563;
}

@media (max-width: 900px) {
  .customer-page {
    grid-template-columns: 1fr;
  }
}
</style>
