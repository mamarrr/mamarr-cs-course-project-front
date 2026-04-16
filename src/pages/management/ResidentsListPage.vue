<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useResidentsStore } from '@/stores/residents.store'
import { useNotifications } from '@/utils/notifications'

interface CreateResidentForm {
  firstName: string
  lastName: string
  idCode: string
  preferredLanguage: string
}

const route = useRoute()
const residentsStore = useResidentsStore()
const notifications = useNotifications()

const companySlug = computed(() =>
  typeof route.params.companySlug === 'string' ? route.params.companySlug : '',
)

const form = reactive<CreateResidentForm>({
  firstName: '',
  lastName: '',
  idCode: '',
  preferredLanguage: '',
})

const localFieldErrors = reactive<Record<keyof CreateResidentForm, string>>({
  firstName: '',
  lastName: '',
  idCode: '',
  preferredLanguage: '',
})

const summaryError = computed(() => residentsStore.pageError)

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = residentsStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = residentsStore.fieldErrors[key.toLowerCase()]?.[0]
    if (lowered) {
      return lowered
    }
  }

  return ''
}

function validateForm(): boolean {
  localFieldErrors.firstName = form.firstName.trim() ? '' : 'First name is required.'
  localFieldErrors.lastName = form.lastName.trim() ? '' : 'Last name is required.'
  localFieldErrors.idCode = form.idCode.trim() ? '' : 'ID code is required.'
  localFieldErrors.preferredLanguage = ''

  return Object.values(localFieldErrors).every((entry) => !entry)
}

function resetForm(): void {
  form.firstName = ''
  form.lastName = ''
  form.idCode = ''
  form.preferredLanguage = ''
}

async function loadResidents(): Promise<void> {
  if (!companySlug.value) {
    return
  }

  await residentsStore.loadResidents(companySlug.value)
}

async function submitCreate(): Promise<void> {
  residentsStore.clearPageError()

  if (!validateForm()) {
    residentsStore.pageError = 'Please fill in required resident fields before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fill in required resident fields.',
      variant: 'warning',
    })
    return
  }

  const created = await residentsStore.createResident(companySlug.value, {
    firstName: form.firstName,
    lastName: form.lastName,
    idCode: form.idCode,
    preferredLanguage: form.preferredLanguage,
  })

  if (!created) {
    notifications.pushToast({
      title: 'Resident creation failed',
      message: residentsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  resetForm()
  notifications.pushToast({
    title: 'Resident created',
    message: 'The resident has been added to this management workspace.',
    variant: 'success',
  })
}

onMounted(() => {
  void loadResidents()
})
</script>

<template>
  <section class="management-page">
    <header>
      <h1>Residents</h1>
      <p>Manage residents in this company workspace.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Resident request error"
      :message="summaryError"
      variant="danger"
    />

    <section class="panel">
      <h2>Create resident</h2>
      <form class="form-grid" @submit.prevent="submitCreate">
        <label>
          <span>First name *</span>
          <input v-model="form.firstName" :disabled="residentsStore.submitPending" type="text" />
          <small
            v-if="localFieldErrors.firstName || fieldErrorValue('firstName')"
            class="field-error"
          >
            {{ localFieldErrors.firstName || fieldErrorValue('firstName') }}
          </small>
        </label>

        <label>
          <span>Last name *</span>
          <input v-model="form.lastName" :disabled="residentsStore.submitPending" type="text" />
          <small
            v-if="localFieldErrors.lastName || fieldErrorValue('lastName')"
            class="field-error"
          >
            {{ localFieldErrors.lastName || fieldErrorValue('lastName') }}
          </small>
        </label>

        <label>
          <span>ID code *</span>
          <input v-model="form.idCode" :disabled="residentsStore.submitPending" type="text" />
          <small v-if="localFieldErrors.idCode || fieldErrorValue('idCode')" class="field-error">
            {{ localFieldErrors.idCode || fieldErrorValue('idCode') }}
          </small>
        </label>

        <label>
          <span>Preferred language</span>
          <input
            v-model="form.preferredLanguage"
            :disabled="residentsStore.submitPending"
            type="text"
          />
          <small v-if="fieldErrorValue('preferredLanguage')" class="field-error">
            {{ fieldErrorValue('preferredLanguage') }}
          </small>
        </label>

        <SubmitButton :pending="residentsStore.submitPending" label="Create resident" />
      </form>
    </section>

    <section class="panel">
      <h2>Residents list</h2>

      <p v-if="residentsStore.isLoading" class="state-copy">Loading residents…</p>

      <p v-else-if="!residentsStore.items.length" class="state-copy">
        No residents yet. Create the first resident using the form above.
      </p>

      <ul v-else class="list-grid">
        <li v-for="item in residentsStore.items" :key="item.residentIdCode" class="list-item">
          <div>
            <h3>{{ item.fullName }}</h3>
            <p>ID code: {{ item.residentIdCode }}</p>
            <p>Status: {{ item.isActive ? 'Active' : 'Inactive' }}</p>
          </div>

          <RouterLink
            :to="{
              name: RouteNames.RESIDENT_DASHBOARD,
              params: { companySlug, residentIdCode: item.residentIdCode },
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
