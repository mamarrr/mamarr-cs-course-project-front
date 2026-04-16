<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import ConfirmTextInput from '@/components/forms/ConfirmTextInput.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { usePropertyWorkspaceStore } from '@/stores/propertyWorkspace.store'
import { useNotifications } from '@/utils/notifications'

interface PropertyProfileForm {
  name: string
  addressLine: string
  city: string
  postalCode: string
  notes: string
  isActive: boolean
}

const route = useRoute()
const router = useRouter()
const propertyWorkspaceStore = usePropertyWorkspaceStore()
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

const form = reactive<PropertyProfileForm>({
  name: '',
  addressLine: '',
  city: '',
  postalCode: '',
  notes: '',
  isActive: true,
})

const localFieldErrors = reactive<Record<keyof PropertyProfileForm, string>>({
  name: '',
  addressLine: '',
  city: '',
  postalCode: '',
  notes: '',
  isActive: '',
})

const deleteConfirmation = ref('')

const summaryError = computed(() => propertyWorkspaceStore.pageError)
const profile = computed(() => propertyWorkspaceStore.profile)

const expectedDeleteText = computed(() => form.name.trim())
const isDeleteTextMatch = computed(() => deleteConfirmation.value === expectedDeleteText.value)

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = propertyWorkspaceStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = propertyWorkspaceStore.fieldErrors[key.toLowerCase()]?.[0]
    if (lowered) {
      return lowered
    }
  }

  return ''
}

function validateUpdateForm(): boolean {
  localFieldErrors.name = form.name.trim() ? '' : 'Name is required.'
  localFieldErrors.addressLine = form.addressLine.trim() ? '' : 'Address line is required.'
  localFieldErrors.city = form.city.trim() ? '' : 'City is required.'
  localFieldErrors.postalCode = form.postalCode.trim() ? '' : 'Postal code is required.'
  localFieldErrors.notes = ''
  localFieldErrors.isActive = ''

  return Object.values(localFieldErrors).every((entry) => !entry)
}

function fillFormFromProfile(): void {
  if (!profile.value) {
    return
  }

  form.name = profile.value.name
  form.addressLine = profile.value.addressLine
  form.city = profile.value.city
  form.postalCode = profile.value.postalCode
  form.notes = profile.value.notes
  form.isActive = profile.value.isActive
}

async function loadProfile(): Promise<void> {
  if (!companySlug.value || !customerSlug.value || !propertySlug.value) {
    return
  }

  const loaded = await propertyWorkspaceStore.loadProfile(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
  )
  if (loaded) {
    fillFormFromProfile()
  }
}

async function submitUpdate(): Promise<void> {
  propertyWorkspaceStore.clearPageError()

  if (!validateUpdateForm()) {
    propertyWorkspaceStore.pageError =
      'Please fill in required property profile fields before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fill in required property profile fields.',
      variant: 'warning',
    })
    return
  }

  const updated = await propertyWorkspaceStore.updateProfile(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    {
      name: form.name,
      addressLine: form.addressLine,
      city: form.city,
      postalCode: form.postalCode,
      notes: form.notes,
      isActive: form.isActive,
    },
  )

  if (!updated) {
    notifications.pushToast({
      title: 'Property profile update failed',
      message: propertyWorkspaceStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  fillFormFromProfile()
  notifications.pushToast({
    title: 'Property profile updated',
    message: 'Property profile changes were saved.',
    variant: 'success',
  })
}

async function submitDelete(): Promise<void> {
  propertyWorkspaceStore.clearPageError()

  if (!isDeleteTextMatch.value) {
    notifications.pushToast({
      title: 'Delete confirmation mismatch',
      message: 'Type the exact property name to confirm deletion.',
      variant: 'warning',
    })
    return
  }

  const deleted = await propertyWorkspaceStore.deleteProfile(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    deleteConfirmation.value,
  )

  if (!deleted) {
    notifications.pushToast({
      title: 'Property deletion failed',
      message: propertyWorkspaceStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  notifications.pushToast({
    title: 'Property deleted',
    message: 'The property profile was removed.',
    variant: 'success',
  })

  await router.push({
    name: RouteNames.CUSTOMER_PROPERTIES,
    params: { companySlug: companySlug.value, customerSlug: customerSlug.value },
  })
}

onMounted(() => {
  void loadProfile()
})
</script>

<template>
  <section class="property-page">
    <header>
      <h1>Property Profile</h1>
      <p>Review, update, or delete this property profile.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Property profile request error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <h2>Update profile</h2>

      <p v-if="propertyWorkspaceStore.isLoading" class="state-copy">Loading profile…</p>

      <form v-else class="form-grid" @submit.prevent="submitUpdate">
        <label>
          <span>Name *</span>
          <input v-model="form.name" :disabled="propertyWorkspaceStore.submitPending" type="text" />
          <small v-if="localFieldErrors.name || fieldErrorValue('name')" class="field-error">
            {{ localFieldErrors.name || fieldErrorValue('name') }}
          </small>
        </label>

        <label>
          <span>Address line *</span>
          <input
            v-model="form.addressLine"
            :disabled="propertyWorkspaceStore.submitPending"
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
          <input v-model="form.city" :disabled="propertyWorkspaceStore.submitPending" type="text" />
          <small v-if="localFieldErrors.city || fieldErrorValue('city')" class="field-error">
            {{ localFieldErrors.city || fieldErrorValue('city') }}
          </small>
        </label>

        <label>
          <span>Postal code *</span>
          <input
            v-model="form.postalCode"
            :disabled="propertyWorkspaceStore.submitPending"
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
          <span>Notes</span>
          <textarea
            v-model="form.notes"
            :disabled="propertyWorkspaceStore.submitPending"
            rows="3"
          />
          <small v-if="fieldErrorValue('notes')" class="field-error">
            {{ fieldErrorValue('notes') }}
          </small>
        </label>

        <label class="checkbox-row">
          <input
            v-model="form.isActive"
            :disabled="propertyWorkspaceStore.submitPending"
            type="checkbox"
          />
          <span>Property is active</span>
        </label>

        <SubmitButton :pending="propertyWorkspaceStore.submitPending" label="Save profile" />
      </form>
    </section>

    <section class="panel panel-danger">
      <h2>Delete property profile</h2>
      <p class="state-copy">
        This action permanently deletes the property profile. To confirm, type the exact property
        name.
      </p>

      <form class="form-grid" @submit.prevent="submitDelete">
        <ConfirmTextInput
          v-model="deleteConfirmation"
          :expected-text="expectedDeleteText"
          :disabled="propertyWorkspaceStore.submitPending"
          label="Confirmation name"
        />

        <small v-if="fieldErrorValue('confirmationName')" class="field-error">
          {{ fieldErrorValue('confirmationName') }}
        </small>

        <SubmitButton
          :pending="propertyWorkspaceStore.submitPending"
          :disabled="!isDeleteTextMatch"
          label="Delete property"
        />
      </form>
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
.property-page > .page-alert,
.property-page > .panel:first-of-type {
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

.field-error {
  color: #b91c1c;
}

.state-copy {
  margin: 0;
  color: #4b5563;
}

@media (max-width: 900px) {
  .property-page {
    grid-template-columns: 1fr;
  }
}
</style>
