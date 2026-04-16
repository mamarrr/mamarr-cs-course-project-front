<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { useUnitTenantsStore } from '@/stores/unitTenants.store'
import { useNotifications } from '@/utils/notifications'

interface CreateLeaseForm {
  residentId: string
  leaseRoleId: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

interface EditLeaseForm {
  leaseRoleId: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

const route = useRoute()
const unitTenantsStore = useUnitTenantsStore()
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

const searchTerm = ref('')
const editingLeaseId = ref<string | null>(null)

const createForm = reactive<CreateLeaseForm>({
  residentId: '',
  leaseRoleId: '',
  startDate: '',
  endDate: '',
  isActive: true,
  notes: '',
})

const editForms = reactive<Record<string, EditLeaseForm>>({})

const createLocalErrors = reactive<Record<keyof CreateLeaseForm, string>>({
  residentId: '',
  leaseRoleId: '',
  startDate: '',
  endDate: '',
  isActive: '',
  notes: '',
})

const summaryError = computed(() => unitTenantsStore.pageError)

function getEditForm(leaseId: string): EditLeaseForm {
  const existing = editForms[leaseId]
  if (existing) {
    return existing
  }

  const created: EditLeaseForm = {
    leaseRoleId: '',
    startDate: '',
    endDate: '',
    isActive: true,
    notes: '',
  }
  editForms[leaseId] = created
  return created
}

function fieldErrorValue(...keys: string[]): string {
  for (const key of keys) {
    const direct = unitTenantsStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = unitTenantsStore.fieldErrors[key.toLowerCase()]?.[0]
    if (lowered) {
      return lowered
    }
  }

  return ''
}

function isDateValueValid(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) {
    return false
  }

  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
}

function isOptionalDateValueValid(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) {
    return true
  }

  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
}

function validateCreateForm(): boolean {
  createLocalErrors.residentId = createForm.residentId.trim()
    ? ''
    : 'Resident selection is required.'
  createLocalErrors.leaseRoleId = createForm.leaseRoleId.trim() ? '' : 'Lease role is required.'
  createLocalErrors.startDate = isDateValueValid(createForm.startDate)
    ? ''
    : 'Start date is required (YYYY-MM-DD).'
  createLocalErrors.endDate = isOptionalDateValueValid(createForm.endDate)
    ? ''
    : 'End date must be in YYYY-MM-DD format.'
  createLocalErrors.isActive = ''
  createLocalErrors.notes = ''

  return Object.values(createLocalErrors).every((entry) => !entry)
}

function validateEditForm(form: EditLeaseForm): boolean {
  return (
    Boolean(form.leaseRoleId.trim()) &&
    isDateValueValid(form.startDate) &&
    isOptionalDateValueValid(form.endDate)
  )
}

function ensureEditFormsFromLeases(): void {
  const ids = new Set(unitTenantsStore.leases.map((entry) => entry.leaseId))

  for (const lease of unitTenantsStore.leases) {
    if (!editForms[lease.leaseId]) {
      editForms[lease.leaseId] = {
        leaseRoleId: lease.leaseRoleId,
        startDate: lease.startDate,
        endDate: lease.endDate,
        isActive: lease.isActive,
        notes: lease.notes,
      }
    }
  }

  for (const existingId of Object.keys(editForms)) {
    if (!ids.has(existingId)) {
      delete editForms[existingId]
    }
  }
}

function ensureDefaultCreateRole(): void {
  if (createForm.leaseRoleId) {
    return
  }

  const firstRole = unitTenantsStore.leaseRoles[0]
  if (firstRole) {
    createForm.leaseRoleId = firstRole.id
  }
}

function resetCreateFormAfterSuccess(): void {
  createForm.residentId = ''
  createForm.startDate = ''
  createForm.endDate = ''
  createForm.isActive = true
  createForm.notes = ''
  createLocalErrors.residentId = ''
  createLocalErrors.leaseRoleId = ''
  createLocalErrors.startDate = ''
  createLocalErrors.endDate = ''
  createLocalErrors.isActive = ''
  createLocalErrors.notes = ''
  ensureDefaultCreateRole()
}

async function loadBootstrap(): Promise<void> {
  if (!companySlug.value || !customerSlug.value || !propertySlug.value || !unitSlug.value) {
    return
  }

  const loaded = await unitTenantsStore.loadBootstrap(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
  )

  if (loaded) {
    ensureEditFormsFromLeases()
    ensureDefaultCreateRole()
  }
}

async function runResidentSearch(): Promise<void> {
  const ok = await unitTenantsStore.searchResidents(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
    searchTerm.value,
  )

  if (!ok) {
    notifications.pushToast({
      title: 'Resident search failed',
      message: unitTenantsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
  }
}

function applyResidentSelection(residentId: string): void {
  createForm.residentId = residentId
  createLocalErrors.residentId = ''
}

function openLeaseEdit(leaseId: string): void {
  getEditForm(leaseId)
  editingLeaseId.value = leaseId
}

function closeLeaseEdit(): void {
  editingLeaseId.value = null
}

async function submitCreateLease(): Promise<void> {
  unitTenantsStore.clearPageError()

  if (!validateCreateForm()) {
    unitTenantsStore.pageError = 'Please fix lease create form errors before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fix lease create form errors before submitting.',
      variant: 'warning',
    })
    return
  }

  const created = await unitTenantsStore.createLease(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
    { ...createForm },
  )

  if (!created) {
    notifications.pushToast({
      title: 'Lease creation failed',
      message: unitTenantsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  ensureEditFormsFromLeases()
  resetCreateFormAfterSuccess()
  notifications.pushToast({
    title: 'Lease created',
    message: 'Resident lease has been added to this unit.',
    variant: 'success',
  })
}

async function submitUpdateLease(leaseId: string): Promise<void> {
  unitTenantsStore.clearPageError()

  const form = editForms[leaseId]
  if (!form || !validateEditForm(form)) {
    unitTenantsStore.pageError = 'Lease update requires role and valid start/end dates.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Lease update requires role and valid start/end dates.',
      variant: 'warning',
    })
    return
  }

  const updated = await unitTenantsStore.updateLease(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
    leaseId,
    form,
  )

  if (!updated) {
    notifications.pushToast({
      title: 'Lease update failed',
      message: unitTenantsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  ensureEditFormsFromLeases()
  editingLeaseId.value = null
  notifications.pushToast({
    title: 'Lease updated',
    message: 'Lease changes were saved.',
    variant: 'success',
  })
}

async function submitDeleteLease(leaseId: string): Promise<void> {
  unitTenantsStore.clearPageError()

  if (!window.confirm('Delete this lease?')) {
    return
  }

  const deleted = await unitTenantsStore.deleteLease(
    companySlug.value,
    customerSlug.value,
    propertySlug.value,
    unitSlug.value,
    leaseId,
  )

  if (!deleted) {
    notifications.pushToast({
      title: 'Lease deletion failed',
      message: unitTenantsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  ensureEditFormsFromLeases()
  if (editingLeaseId.value === leaseId) {
    editingLeaseId.value = null
  }
  notifications.pushToast({
    title: 'Lease deleted',
    message: 'Lease was removed from this unit.',
    variant: 'success',
  })
}

onMounted(() => {
  void loadBootstrap()
})
</script>

<template>
  <section class="unit-page">
    <header>
      <h1>Unit Tenants</h1>
      <p>Manage tenant leases for this unit.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Unit tenants request error"
      :message="summaryError"
      variant="danger"
    />

    <div class="column-stack">
      <section class="panel">
        <h2>Resident search</h2>
        <form class="search-row" @submit.prevent="runResidentSearch">
          <input
            v-model="searchTerm"
            :disabled="unitTenantsStore.searchPending"
            type="text"
            placeholder="Search by name or ID code"
          />
          <SubmitButton :pending="unitTenantsStore.searchPending" label="Search" />
        </form>

        <p v-if="!unitTenantsStore.residentSearchResults.length" class="state-copy">
          No resident search results yet.
        </p>
        <ul v-else class="list-grid">
          <li
            v-for="resident in unitTenantsStore.residentSearchResults"
            :key="resident.residentId"
            class="list-item"
          >
            <div>
              <strong>{{ resident.fullName || 'Unnamed resident' }}</strong>
              <p>ID code: {{ resident.idCode || '—' }}</p>
              <p>Status: {{ resident.isActive ? 'Active' : 'Inactive' }}</p>
            </div>
            <button
              type="button"
              class="action-button"
              :disabled="unitTenantsStore.submitPending"
              @click="applyResidentSelection(resident.residentId)"
            >
              Use resident
            </button>
          </li>
        </ul>
      </section>

      <section class="panel">
        <h2>Create lease</h2>
        <form class="form-grid" @submit.prevent="submitCreateLease">
          <label>
            <span>Resident ID *</span>
            <input
              v-model="createForm.residentId"
              :disabled="unitTenantsStore.submitPending"
              type="text"
            />
            <small
              v-if="createLocalErrors.residentId || fieldErrorValue('residentId')"
              class="field-error"
            >
              {{ createLocalErrors.residentId || fieldErrorValue('residentId') }}
            </small>
          </label>

          <label>
            <span>Lease role *</span>
            <select v-model="createForm.leaseRoleId" :disabled="unitTenantsStore.submitPending">
              <option value="">Select lease role</option>
              <option v-for="role in unitTenantsStore.leaseRoles" :key="role.id" :value="role.id">
                {{ role.label || role.code || role.id }}
              </option>
            </select>
            <small
              v-if="createLocalErrors.leaseRoleId || fieldErrorValue('leaseRoleId')"
              class="field-error"
            >
              {{ createLocalErrors.leaseRoleId || fieldErrorValue('leaseRoleId') }}
            </small>
          </label>

          <label>
            <span>Start date *</span>
            <input
              v-model="createForm.startDate"
              :disabled="unitTenantsStore.submitPending"
              type="date"
            />
            <small
              v-if="createLocalErrors.startDate || fieldErrorValue('startDate')"
              class="field-error"
            >
              {{ createLocalErrors.startDate || fieldErrorValue('startDate') }}
            </small>
          </label>

          <label>
            <span>End date</span>
            <input
              v-model="createForm.endDate"
              :disabled="unitTenantsStore.submitPending"
              type="date"
            />
            <small
              v-if="createLocalErrors.endDate || fieldErrorValue('endDate')"
              class="field-error"
            >
              {{ createLocalErrors.endDate || fieldErrorValue('endDate') }}
            </small>
          </label>

          <label class="checkbox-row">
            <input
              v-model="createForm.isActive"
              :disabled="unitTenantsStore.submitPending"
              type="checkbox"
            />
            <span>Lease is active</span>
          </label>

          <label>
            <span>Notes</span>
            <textarea
              v-model="createForm.notes"
              :disabled="unitTenantsStore.submitPending"
              rows="3"
            />
            <small v-if="fieldErrorValue('notes')" class="field-error">{{
              fieldErrorValue('notes')
            }}</small>
          </label>

          <SubmitButton :pending="unitTenantsStore.submitPending" label="Create lease" />
        </form>
      </section>
    </div>

    <section class="panel">
      <h2>Current leases</h2>

      <p v-if="unitTenantsStore.isLoading" class="state-copy">Loading tenant leases…</p>
      <p v-else-if="!unitTenantsStore.leases.length" class="state-copy">
        No leases found for this unit.
      </p>

      <ul v-else class="list-grid">
        <li v-for="lease in unitTenantsStore.leases" :key="lease.leaseId" class="lease-item">
          <header class="lease-header">
            <div>
              <strong>{{ lease.residentName || 'Unnamed resident' }}</strong>
              <p>ID code: {{ lease.residentIdCode || '—' }}</p>
            </div>
            <div class="actions-row">
              <button
                v-if="editingLeaseId !== lease.leaseId"
                type="button"
                class="action-button"
                :disabled="unitTenantsStore.submitPending"
                @click="openLeaseEdit(lease.leaseId)"
              >
                Edit
              </button>
              <button
                v-else
                type="button"
                class="action-button"
                :disabled="unitTenantsStore.submitPending"
                @click="closeLeaseEdit"
              >
                Close edit
              </button>
              <button
                type="button"
                class="danger-button"
                :disabled="unitTenantsStore.submitPending"
                @click="submitDeleteLease(lease.leaseId)"
              >
                Delete lease
              </button>
            </div>
          </header>

          <form
            v-if="editingLeaseId === lease.leaseId"
            class="form-grid"
            @submit.prevent="submitUpdateLease(lease.leaseId)"
          >
            <label>
              <span>Lease role *</span>
              <select
                v-model="getEditForm(lease.leaseId).leaseRoleId"
                :disabled="unitTenantsStore.submitPending"
              >
                <option value="">Select lease role</option>
                <option v-for="role in unitTenantsStore.leaseRoles" :key="role.id" :value="role.id">
                  {{ role.label || role.code || role.id }}
                </option>
              </select>
              <small v-if="fieldErrorValue('leaseRoleId')" class="field-error">
                {{ fieldErrorValue('leaseRoleId') }}
              </small>
            </label>

            <label>
              <span>Start date *</span>
              <input
                v-model="getEditForm(lease.leaseId).startDate"
                :disabled="unitTenantsStore.submitPending"
                type="date"
              />
              <small v-if="fieldErrorValue('startDate')" class="field-error">
                {{ fieldErrorValue('startDate') }}
              </small>
            </label>

            <label>
              <span>End date</span>
              <input
                v-model="getEditForm(lease.leaseId).endDate"
                :disabled="unitTenantsStore.submitPending"
                type="date"
              />
              <small v-if="fieldErrorValue('endDate')" class="field-error">
                {{ fieldErrorValue('endDate') }}
              </small>
            </label>

            <label class="checkbox-row">
              <input
                v-model="getEditForm(lease.leaseId).isActive"
                :disabled="unitTenantsStore.submitPending"
                type="checkbox"
              />
              <span>Lease is active</span>
            </label>

            <label>
              <span>Notes</span>
              <textarea
                v-model="getEditForm(lease.leaseId).notes"
                :disabled="unitTenantsStore.submitPending"
                rows="3"
              />
              <small v-if="fieldErrorValue('notes')" class="field-error">
                {{ fieldErrorValue('notes') }}
              </small>
            </label>

            <div class="actions-row">
              <SubmitButton :pending="unitTenantsStore.submitPending" label="Update lease" />
            </div>
          </form>
        </li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
.unit-page {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.unit-page > header,
.unit-page > .page-alert {
  grid-column: 1 / -1;
}

.column-stack {
  display: grid;
  gap: 1rem;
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

.form-grid {
  display: grid;
  gap: 0.75rem;
}

.search-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.5rem;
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

.list-item,
.lease-item {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 0.75rem;
  display: grid;
  gap: 0.625rem;
}

.list-item {
  grid-template-columns: 1fr auto;
  align-items: center;
}

.list-item p,
.lease-item p {
  margin: 0.25rem 0 0;
  color: #4b5563;
}

.action-button {
  border: 1px solid #93c5fd;
  background: #eff6ff;
  color: #1e40af;
  border-radius: 0.5rem;
  padding: 0.45rem 0.625rem;
  cursor: pointer;
}

.actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.lease-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.danger-button {
  border: 1px solid #fca5a5;
  background: #fff1f2;
  color: #b91c1c;
  border-radius: 0.5rem;
  padding: 0.625rem 0.875rem;
  cursor: pointer;
}

.danger-button:disabled,
.action-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 760px) {
  .unit-page {
    grid-template-columns: 1fr;
  }

  .search-row,
  .list-item {
    grid-template-columns: 1fr;
  }
}
</style>
