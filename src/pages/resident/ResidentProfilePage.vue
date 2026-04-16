<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import ConfirmTextInput from '@/components/forms/ConfirmTextInput.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useResidentWorkspaceStore } from '@/stores/residentWorkspace.store'
import { useNotifications } from '@/utils/notifications'

interface ResidentProfileForm {
  firstName: string
  lastName: string
  idCode: string
  preferredLanguage: string
  isActive: boolean
}

const route = useRoute()
const router = useRouter()
const residentWorkspaceStore = useResidentWorkspaceStore()
const notifications = useNotifications()

const companySlug = computed(() =>
  typeof route.params.companySlug === 'string' ? route.params.companySlug : '',
)

const residentIdCode = computed(() =>
  typeof route.params.residentIdCode === 'string' ? route.params.residentIdCode : '',
)

const form = reactive<ResidentProfileForm>({
  firstName: '',
  lastName: '',
  idCode: '',
  preferredLanguage: '',
  isActive: true,
})

const localFieldErrors = reactive<Record<keyof ResidentProfileForm, string>>({
  firstName: '',
  lastName: '',
  idCode: '',
  preferredLanguage: '',
  isActive: '',
})

const deleteConfirmation = ref('')

const summaryError = computed(() => residentWorkspaceStore.pageError)
const profile = computed(() => residentWorkspaceStore.profile)

const expectedDeleteText = computed(() => form.idCode.trim())
const isDeleteTextMatch = computed(() => deleteConfirmation.value === expectedDeleteText.value)

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = residentWorkspaceStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = residentWorkspaceStore.fieldErrors[key.toLowerCase()]?.[0]
    if (lowered) {
      return lowered
    }
  }

  return ''
}

function validateUpdateForm(): boolean {
  localFieldErrors.firstName = form.firstName.trim() ? '' : 'First name is required.'
  localFieldErrors.lastName = form.lastName.trim() ? '' : 'Last name is required.'
  localFieldErrors.idCode = form.idCode.trim() ? '' : 'ID code is required.'
  localFieldErrors.preferredLanguage = ''
  localFieldErrors.isActive = ''

  return Object.values(localFieldErrors).every((entry) => !entry)
}

function fillFormFromProfile(): void {
  if (!profile.value) {
    return
  }

  form.firstName = profile.value.firstName
  form.lastName = profile.value.lastName
  form.idCode = profile.value.residentIdCode
  form.preferredLanguage = profile.value.preferredLanguage
  form.isActive = profile.value.isActive
}

async function loadProfile(): Promise<void> {
  if (!companySlug.value || !residentIdCode.value) {
    return
  }

  const loaded = await residentWorkspaceStore.loadProfile(companySlug.value, residentIdCode.value)
  if (loaded) {
    fillFormFromProfile()
  }
}

async function submitUpdate(): Promise<void> {
  residentWorkspaceStore.clearPageError()

  if (!validateUpdateForm()) {
    residentWorkspaceStore.pageError =
      'Please fill in required resident profile fields before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fill in required resident profile fields.',
      variant: 'warning',
    })
    return
  }

  const updated = await residentWorkspaceStore.updateProfile(
    companySlug.value,
    residentIdCode.value,
    {
      firstName: form.firstName,
      lastName: form.lastName,
      idCode: form.idCode,
      preferredLanguage: form.preferredLanguage,
      isActive: form.isActive,
    },
  )

  if (!updated) {
    notifications.pushToast({
      title: 'Resident profile update failed',
      message: residentWorkspaceStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  fillFormFromProfile()
  notifications.pushToast({
    title: 'Resident profile updated',
    message: 'Resident profile changes were saved.',
    variant: 'success',
  })
}

async function submitDelete(): Promise<void> {
  residentWorkspaceStore.clearPageError()

  if (!isDeleteTextMatch.value) {
    notifications.pushToast({
      title: 'Delete confirmation mismatch',
      message: 'Type the exact resident ID code to confirm deletion.',
      variant: 'warning',
    })
    return
  }

  const deleted = await residentWorkspaceStore.deleteProfile(
    companySlug.value,
    residentIdCode.value,
    deleteConfirmation.value,
  )

  if (!deleted) {
    notifications.pushToast({
      title: 'Resident deletion failed',
      message: residentWorkspaceStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  notifications.pushToast({
    title: 'Resident deleted',
    message: 'The resident profile was removed.',
    variant: 'success',
  })

  await router.push({
    name: RouteNames.MANAGEMENT_RESIDENTS,
    params: { companySlug: companySlug.value },
  })
}

onMounted(() => {
  void loadProfile()
})
</script>

<template>
  <section class="resident-page">
    <header>
      <h1>Resident Details</h1>
      <p>Review, update, or delete this resident profile.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Resident profile request error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <h2>Update details</h2>

      <p v-if="residentWorkspaceStore.isLoading" class="state-copy">Loading profile…</p>

      <form v-else class="form-grid" @submit.prevent="submitUpdate">
        <label>
          <span>First name *</span>
          <input
            v-model="form.firstName"
            :disabled="residentWorkspaceStore.submitPending"
            type="text"
          />
          <small
            v-if="localFieldErrors.firstName || fieldErrorValue('firstName')"
            class="field-error"
          >
            {{ localFieldErrors.firstName || fieldErrorValue('firstName') }}
          </small>
        </label>

        <label>
          <span>Last name *</span>
          <input
            v-model="form.lastName"
            :disabled="residentWorkspaceStore.submitPending"
            type="text"
          />
          <small
            v-if="localFieldErrors.lastName || fieldErrorValue('lastName')"
            class="field-error"
          >
            {{ localFieldErrors.lastName || fieldErrorValue('lastName') }}
          </small>
        </label>

        <label>
          <span>ID code *</span>
          <input
            v-model="form.idCode"
            :disabled="residentWorkspaceStore.submitPending"
            type="text"
          />
          <small v-if="localFieldErrors.idCode || fieldErrorValue('idCode')" class="field-error">
            {{ localFieldErrors.idCode || fieldErrorValue('idCode') }}
          </small>
        </label>

        <label>
          <span>Preferred language</span>
          <input
            v-model="form.preferredLanguage"
            :disabled="residentWorkspaceStore.submitPending"
            type="text"
          />
          <small v-if="fieldErrorValue('preferredLanguage')" class="field-error">
            {{ fieldErrorValue('preferredLanguage') }}
          </small>
        </label>

        <label class="checkbox-row">
          <input
            v-model="form.isActive"
            :disabled="residentWorkspaceStore.submitPending"
            type="checkbox"
          />
          <span>Resident is active</span>
        </label>

        <SubmitButton :pending="residentWorkspaceStore.submitPending" label="Save details" />
      </form>
    </section>

    <section class="panel panel-danger">
      <h2>Delete resident profile</h2>
      <p class="state-copy">
        This action permanently deletes the resident profile. To confirm, type the exact resident ID
        code.
      </p>

      <form class="form-grid" @submit.prevent="submitDelete">
        <ConfirmTextInput
          v-model="deleteConfirmation"
          :expected-text="expectedDeleteText"
          :disabled="residentWorkspaceStore.submitPending"
          label="Confirmation ID code"
        />

        <small v-if="fieldErrorValue('confirmationIdCode')" class="field-error">
          {{ fieldErrorValue('confirmationIdCode') }}
        </small>

        <SubmitButton
          :pending="residentWorkspaceStore.submitPending"
          :disabled="!isDeleteTextMatch"
          label="Delete resident"
        />
      </form>
    </section>
  </section>
</template>

<style scoped>
.resident-page {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.resident-page > header,
.resident-page > .page-alert,
.resident-page > .panel:first-of-type {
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

input,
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

.checkbox-row input {
  width: 1rem;
  height: 1rem;
}

.field-error {
  color: #b91c1c;
}

.state-copy {
  margin: 0;
  color: #4b5563;
}

@media (max-width: 900px) {
  .resident-page {
    grid-template-columns: 1fr;
  }
}
</style>
