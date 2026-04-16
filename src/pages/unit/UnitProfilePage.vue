<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import ConfirmTextInput from '@/components/forms/ConfirmTextInput.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useUnitWorkspaceStore } from '@/stores/unitWorkspace.store'
import { useNotifications } from '@/utils/notifications'

interface UnitProfileForm {
  unitNr: string
  floorNr: string
  sizeM2: string
  notes: string
  isActive: boolean
}

const route = useRoute()
const router = useRouter()
const unitWorkspaceStore = useUnitWorkspaceStore()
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

const unitSlug = computed(() =>
  typeof route.params.unitSlug === 'string' ? route.params.unitSlug : '',
)

const form = reactive<UnitProfileForm>({
  unitNr: '',
  floorNr: '',
  sizeM2: '',
  notes: '',
  isActive: true,
})

const localFieldErrors = reactive<Record<keyof UnitProfileForm, string>>({
  unitNr: '',
  floorNr: '',
  sizeM2: '',
  notes: '',
  isActive: '',
})

const deleteConfirmation = ref('')

const summaryError = computed(() => unitWorkspaceStore.pageError)
const profile = computed(() => unitWorkspaceStore.profile)

const expectedDeleteText = computed(() => form.unitNr.trim())
const isDeleteTextMatch = computed(() => deleteConfirmation.value === expectedDeleteText.value)

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = unitWorkspaceStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = unitWorkspaceStore.fieldErrors[key.toLowerCase()]?.[0]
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

function validateUpdateForm(): boolean {
  localFieldErrors.unitNr = form.unitNr.trim() ? '' : 'Unit number is required.'
  localFieldErrors.floorNr = validateIntegerInput(form.floorNr)
    ? ''
    : 'Floor number must be a whole number.'
  localFieldErrors.sizeM2 = validateNumberInput(form.sizeM2) ? '' : 'Size must be a valid number.'
  localFieldErrors.notes = ''
  localFieldErrors.isActive = ''

  return Object.values(localFieldErrors).every((entry) => !entry)
}

function fillFormFromProfile(): void {
  if (!profile.value) {
    return
  }

  form.unitNr = profile.value.unitNr
  form.floorNr = profile.value.floorNr === null ? '' : String(profile.value.floorNr)
  form.sizeM2 = profile.value.sizeM2 === null ? '' : String(profile.value.sizeM2)
  form.notes = profile.value.notes
  form.isActive = profile.value.isActive
}

async function loadProfile(): Promise<void> {
  if (!companySlug.value || !customerSlug.value || !propertySlug.value || !unitSlug.value) {
    return
  }

  const loaded = await unitWorkspaceStore.loadProfile(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
  )

  if (loaded) {
    fillFormFromProfile()
  }
}

async function submitUpdate(): Promise<void> {
  unitWorkspaceStore.clearPageError()

  if (!validateUpdateForm()) {
    unitWorkspaceStore.pageError = 'Please fix unit profile validation errors before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fix unit profile validation errors before submitting.',
      variant: 'warning',
    })
    return
  }

  const updated = await unitWorkspaceStore.updateProfile(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
    {
      unitNr: form.unitNr,
      floorNr: form.floorNr,
      sizeM2: form.sizeM2,
      notes: form.notes,
      isActive: form.isActive,
    },
  )

  if (!updated) {
    notifications.pushToast({
      title: 'Unit profile update failed',
      message: unitWorkspaceStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  fillFormFromProfile()
  notifications.pushToast({
    title: 'Unit profile updated',
    message: 'Unit profile changes were saved.',
    variant: 'success',
  })
}

async function submitDelete(): Promise<void> {
  unitWorkspaceStore.clearPageError()

  if (!isDeleteTextMatch.value) {
    notifications.pushToast({
      title: 'Delete confirmation mismatch',
      message: 'Type the exact unit number to confirm deletion.',
      variant: 'warning',
    })
    return
  }

  const deleted = await unitWorkspaceStore.deleteProfile(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
    deleteConfirmation.value,
  )

  if (!deleted) {
    notifications.pushToast({
      title: 'Unit deletion failed',
      message: unitWorkspaceStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  notifications.pushToast({
    title: 'Unit deleted',
    message: 'The unit profile was removed.',
    variant: 'success',
  })

  await router.push({
    name: RouteNames.PROPERTY_UNITS,
    params: {
      companySlug: companySlug.value,
      customerSlug: customerSlug.value,
      propertySlug: propertySlug.value,
    },
  })
}

onMounted(() => {
  void loadProfile()
})
</script>

<template>
  <section class="unit-page">
    <header>
      <h1>Unit Profile</h1>
      <p>Review, update, or delete this unit profile.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Unit profile request error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <h2>Update profile</h2>

      <p v-if="unitWorkspaceStore.isLoading" class="state-copy">Loading profile…</p>

      <form v-else class="form-grid" @submit.prevent="submitUpdate">
        <label>
          <span>Unit number *</span>
          <input v-model="form.unitNr" :disabled="unitWorkspaceStore.submitPending" type="text" />
          <small v-if="localFieldErrors.unitNr || fieldErrorValue('unitNr')" class="field-error">
            {{ localFieldErrors.unitNr || fieldErrorValue('unitNr') }}
          </small>
        </label>

        <label>
          <span>Floor number</span>
          <input v-model="form.floorNr" :disabled="unitWorkspaceStore.submitPending" type="text" />
          <small v-if="localFieldErrors.floorNr || fieldErrorValue('floorNr')" class="field-error">
            {{ localFieldErrors.floorNr || fieldErrorValue('floorNr') }}
          </small>
        </label>

        <label>
          <span>Size (m²)</span>
          <input v-model="form.sizeM2" :disabled="unitWorkspaceStore.submitPending" type="text" />
          <small v-if="localFieldErrors.sizeM2 || fieldErrorValue('sizeM2')" class="field-error">
            {{ localFieldErrors.sizeM2 || fieldErrorValue('sizeM2') }}
          </small>
        </label>

        <label>
          <span>Notes</span>
          <textarea v-model="form.notes" :disabled="unitWorkspaceStore.submitPending" rows="3" />
          <small v-if="fieldErrorValue('notes')" class="field-error">
            {{ fieldErrorValue('notes') }}
          </small>
        </label>

        <label class="checkbox-row">
          <input
            v-model="form.isActive"
            :disabled="unitWorkspaceStore.submitPending"
            type="checkbox"
          />
          <span>Unit is active</span>
        </label>

        <SubmitButton :pending="unitWorkspaceStore.submitPending" label="Save profile" />
      </form>
    </section>

    <section class="panel panel-danger">
      <h2>Delete unit profile</h2>
      <p class="state-copy">
        This action permanently deletes the unit profile. To confirm, type the exact unit number.
      </p>

      <form class="form-grid" @submit.prevent="submitDelete">
        <ConfirmTextInput
          v-model="deleteConfirmation"
          :expected-text="expectedDeleteText"
          :disabled="unitWorkspaceStore.submitPending"
          label="Confirmation unit number"
        />

        <small v-if="fieldErrorValue('confirmationUnitNr')" class="field-error">
          {{ fieldErrorValue('confirmationUnitNr') }}
        </small>

        <SubmitButton
          :pending="unitWorkspaceStore.submitPending"
          :disabled="!isDeleteTextMatch"
          label="Delete unit"
        />
      </form>
    </section>
  </section>
</template>

<style scoped>
.unit-page {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.unit-page > header,
.unit-page > .page-alert,
.unit-page > .panel:first-of-type {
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
  color: #374151;
}

@media (max-width: 900px) {
  .unit-page {
    grid-template-columns: 1fr;
  }
}
</style>
