<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { onboardingClient } from '@/api/onboarding/onboardingClient'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useAuthStore } from '@/stores/auth.store'
import { useContextStore } from '@/stores/context.store'
import { useNotifications } from '@/utils/notifications'

interface CompanyForm {
  name: string
  registryCode: string
  vatNumber: string
  email: string
  phone: string
  address: string
}

const router = useRouter()
const authStore = useAuthStore()
const contextStore = useContextStore()
const notifications = useNotifications()

const form = reactive<CompanyForm>({
  name: '',
  registryCode: '',
  vatNumber: '',
  email: '',
  phone: '',
  address: '',
})

const fieldErrors = reactive<Record<keyof CompanyForm, string>>({
  name: '',
  registryCode: '',
  vatNumber: '',
  email: '',
  phone: '',
  address: '',
})

const summaryError = ref<string | null>(null)
const pending = ref(false)

function validate(): boolean {
  fieldErrors.name = form.name.trim() ? '' : 'Company name is required.'
  fieldErrors.registryCode = form.registryCode.trim() ? '' : 'Registry code is required.'
  fieldErrors.vatNumber = form.vatNumber.trim() ? '' : 'VAT number is required.'
  fieldErrors.email = form.email.trim() ? '' : 'Email is required.'
  fieldErrors.phone = form.phone.trim() ? '' : 'Phone is required.'
  fieldErrors.address = form.address.trim() ? '' : 'Address is required.'

  return Object.values(fieldErrors).every((value) => !value)
}

async function submit(): Promise<void> {
  summaryError.value = null

  if (!validate()) {
    summaryError.value = 'Please fix the highlighted fields before continuing.'
    return
  }

  pending.value = true
  try {
    const createResult = await onboardingClient.createManagementCompany({
      name: form.name.trim(),
      registryCode: form.registryCode.trim(),
      vatNumber: form.vatNumber.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    })

    if (!createResult.ok) {
      fieldErrors.name = createResult.error.fieldErrors.name?.[0] ?? ''
      fieldErrors.registryCode = createResult.error.fieldErrors.registryCode?.[0] ?? ''
      fieldErrors.vatNumber = createResult.error.fieldErrors.vatNumber?.[0] ?? ''
      fieldErrors.email = createResult.error.fieldErrors.email?.[0] ?? ''
      fieldErrors.phone = createResult.error.fieldErrors.phone?.[0] ?? ''
      fieldErrors.address = createResult.error.fieldErrors.address?.[0] ?? ''
      summaryError.value = createResult.error.message

      notifications.pushToast({
        title: 'Creation failed',
        message: createResult.error.message,
        variant: 'danger',
      })
      return
    }

    const contextsResult = await contextStore.loadContexts()
    if (!contextsResult.ok) {
      summaryError.value = contextsResult.error.message
      notifications.pushToast({
        title: 'Context refresh failed',
        message: contextsResult.error.message,
        variant: 'danger',
      })
      return
    }

    notifications.pushToast({
      title: 'Management company created',
      message: 'Workspace is ready.',
      variant: 'success',
    })

    await router.replace(
      contextStore.resolveWorkspaceRoute(createResult.data.managementCompanySlug ?? undefined),
    )
  } finally {
    pending.value = false
  }
}

async function logout(): Promise<void> {
  await authStore.logout()
  notifications.pushToast({
    title: 'Signed out',
    message: 'You have been logged out.',
    variant: 'info',
  })
  await router.replace({ name: RouteNames.AUTH_LOGIN })
}
</script>

<template>
  <section class="onboarding-card">
    <header>
      <h1>Create management company</h1>
      <p>Create your first management company to unlock workspace access.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Submission error"
      :message="summaryError"
      variant="danger"
    />

    <form class="company-form" @submit.prevent="submit">
      <label>
        <span>Company name</span>
        <input v-model="form.name" type="text" :disabled="pending" />
        <small v-if="fieldErrors.name" class="field-error">{{ fieldErrors.name }}</small>
      </label>

      <label>
        <span>Registry code</span>
        <input v-model="form.registryCode" type="text" :disabled="pending" />
        <small v-if="fieldErrors.registryCode" class="field-error">{{
          fieldErrors.registryCode
        }}</small>
      </label>

      <label>
        <span>VAT number</span>
        <input v-model="form.vatNumber" type="text" :disabled="pending" />
        <small v-if="fieldErrors.vatNumber" class="field-error">{{ fieldErrors.vatNumber }}</small>
      </label>

      <label>
        <span>Email</span>
        <input v-model="form.email" type="email" :disabled="pending" />
        <small v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</small>
      </label>

      <label>
        <span>Phone</span>
        <input v-model="form.phone" type="tel" :disabled="pending" />
        <small v-if="fieldErrors.phone" class="field-error">{{ fieldErrors.phone }}</small>
      </label>

      <label>
        <span>Address</span>
        <textarea v-model="form.address" rows="3" :disabled="pending" />
        <small v-if="fieldErrors.address" class="field-error">{{ fieldErrors.address }}</small>
      </label>

      <SubmitButton :pending="pending" label="Create management company" />
    </form>

    <div class="actions">
      <button type="button" class="secondary" :disabled="pending" @click="logout">Logout</button>
    </div>
  </section>
</template>

<style scoped>
.onboarding-card {
  border: 1px solid #d8e2f1;
  border-radius: 1rem;
  background: #fff;
  padding: 1.125rem;
  display: grid;
  gap: 1rem;
  box-shadow: 0 12px 28px rgba(16, 24, 40, 0.08);
}

h1 {
  margin: 0;
  font-size: 1.25rem;
}

p {
  margin: 0.375rem 0 0;
  color: #4b5563;
}

.company-form {
  display: grid;
  gap: 0.875rem;
}

label {
  display: grid;
  gap: 0.375rem;
}

input,
textarea {
  border: 1px solid #bfd0eb;
  border-radius: 0.625rem;
  padding: 0.625rem 0.75rem;
}

input:focus,
textarea:focus {
  outline: none;
  border-color: #8bb2ff;
  box-shadow: 0 0 0 3px rgba(31, 95, 214, 0.15);
}

.field-error {
  color: #b91c1c;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.secondary {
  border: 1px solid #cad7ea;
  background: #f7faff;
  border-radius: 0.625rem;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
}
</style>
