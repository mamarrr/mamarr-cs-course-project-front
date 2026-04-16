<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { useResidentUnitsStore } from '@/stores/residentUnits.store'
import { useNotifications } from '@/utils/notifications'

interface CreateLeaseForm {
  unitId: string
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
const residentUnitsStore = useResidentUnitsStore()
const notifications = useNotifications()

const companySlug = computed(() =>
  typeof route.params.companySlug === 'string' ? route.params.companySlug : '',
)

const residentIdCode = computed(() =>
  typeof route.params.residentIdCode === 'string' ? route.params.residentIdCode : '',
)

const searchTerm = ref('')
const editingLeaseId = ref<string | null>(null)

const createForm = reactive<CreateLeaseForm>({
  unitId: '',
  leaseRoleId: '',
  startDate: '',
  endDate: '',
  isActive: true,
  notes: '',
})

const editForms = reactive<Record<string, EditLeaseForm>>({})

const createLocalErrors = reactive<Record<keyof CreateLeaseForm, string>>({
  unitId: '',
  leaseRoleId: '',
  startDate: '',
  endDate: '',
  isActive: '',
  notes: '',
})

const summaryError = computed(() => residentUnitsStore.pageError)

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
    const direct = residentUnitsStore.fieldErrors[key]?.[0]
    if (direct) {
      return direct
    }

    const lowered = residentUnitsStore.fieldErrors[key.toLowerCase()]?.[0]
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
  createLocalErrors.unitId = createForm.unitId.trim() ? '' : 'Unit selection is required.'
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
  const ids = new Set(residentUnitsStore.leases.map((entry) => entry.leaseId))

  for (const lease of residentUnitsStore.leases) {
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

  const firstRole = residentUnitsStore.leaseRoles[0]
  if (firstRole) {
    createForm.leaseRoleId = firstRole.id
  }
}

function resetCreateFormAfterSuccess(): void {
  createForm.unitId = ''
  createForm.startDate = ''
  createForm.endDate = ''
  createForm.isActive = true
  createForm.notes = ''
  createLocalErrors.unitId = ''
  createLocalErrors.leaseRoleId = ''
  createLocalErrors.startDate = ''
  createLocalErrors.endDate = ''
  createLocalErrors.isActive = ''
  createLocalErrors.notes = ''
  ensureDefaultCreateRole()
}

async function loadBootstrap(): Promise<void> {
  if (!companySlug.value || !residentIdCode.value) {
    return
  }

  const loaded = await residentUnitsStore.loadBootstrap(companySlug.value, residentIdCode.value)
  if (loaded) {
    ensureEditFormsFromLeases()
    ensureDefaultCreateRole()
  }
}

async function runPropertySearch(): Promise<void> {
  const ok = await residentUnitsStore.searchProperties(
    companySlug.value,
    residentIdCode.value,
    searchTerm.value,
  )

  if (!ok) {
    notifications.pushToast({
      title: 'Property search failed',
      message: residentUnitsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
  }
}

async function selectProperty(propertyId: string): Promise<void> {
  const loaded = await residentUnitsStore.loadPropertyUnits(
    companySlug.value,
    residentIdCode.value,
    propertyId,
  )

  if (!loaded) {
    notifications.pushToast({
      title: 'Property units load failed',
      message: residentUnitsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
  }
}

function applyUnitSelection(unitId: string): void {
  createForm.unitId = unitId
  createLocalErrors.unitId = ''
}

function openLeaseEdit(leaseId: string): void {
  getEditForm(leaseId)
  editingLeaseId.value = leaseId
}

function closeLeaseEdit(): void {
  editingLeaseId.value = null
}

async function submitCreateLease(): Promise<void> {
  residentUnitsStore.clearPageError()

  if (!validateCreateForm()) {
    residentUnitsStore.pageError = 'Please fix lease create form errors before submitting.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Please fix lease create form errors before submitting.',
      variant: 'warning',
    })
    return
  }

  const created = await residentUnitsStore.createLease(companySlug.value, residentIdCode.value, {
    ...createForm,
  })

  if (!created) {
    notifications.pushToast({
      title: 'Lease creation failed',
      message: residentUnitsStore.pageError ?? 'Request failed.',
      variant: 'danger',
    })
    return
  }

  ensureEditFormsFromLeases()
  resetCreateFormAfterSuccess()
  notifications.pushToast({
    title: 'Lease created',
    message: 'Resident lease has been created.',
    variant: 'success',
  })
}

async function submitUpdateLease(leaseId: string): Promise<void> {
  residentUnitsStore.clearPageError()

  const form = editForms[leaseId]
  if (!form || !validateEditForm(form)) {
    residentUnitsStore.pageError = 'Lease update requires role and valid start/end dates.'
    notifications.pushToast({
      title: 'Validation failed',
      message: 'Lease update requires role and valid start/end dates.',
      variant: 'warning',
    })
    return
  }

  const updated = await residentUnitsStore.updateLease(
    companySlug.value,
    residentIdCode.value,
    leaseId,
    form,
  )

  if (!updated) {
    notifications.pushToast({
      title: 'Lease update failed',
      message: residentUnitsStore.pageError ?? 'Request failed.',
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
  residentUnitsStore.clearPageError()

  if (!window.confirm('Delete this lease?')) {
    return
  }

  const deleted = await residentUnitsStore.deleteLease(
    companySlug.value,
    residentIdCode.value,
    leaseId,
  )

  if (!deleted) {
    notifications.pushToast({
      title: 'Lease deletion failed',
      message: residentUnitsStore.pageError ?? 'Request failed.',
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
    message: 'Lease was removed.',
    variant: 'success',
  })
}

onMounted(() => {
  void loadBootstrap()
})
</script>

<template>
  <section class="resident-page">
    <header>
      <h1>Resident Units</h1>
      <p>Manage property-unit leases linked to this resident.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Resident units request error"
      :message="summaryError"
      variant="danger"
    />

    <div class="column-stack">
      <section class="panel">
        <h2>Property search</h2>
        <form class="search-row" @submit.prevent="runPropertySearch">
          <input
            v-model="searchTerm"
            :disabled="residentUnitsStore.searchPending"
            type="text"
            placeholder="Search properties by name, customer, or address"
          />
          <SubmitButton :pending="residentUnitsStore.searchPending" label="Search" />
        </form>

        <p v-if="!residentUnitsStore.propertySearchResults.length" class="state-copy">
          No property search results yet.
        </p>

        <ul v-else class="list-grid">
          <li
            v-for="property in residentUnitsStore.propertySearchResults"
            :key="property.propertyId"
            class="list-item"
          >
            <div>
              <strong>{{ property.propertyName || 'Unnamed property' }}</strong>
              <p>Customer: {{ property.customerName || property.customerSlug || '—' }}</p>
              <p>
                {{ property.addressLine || '—' }}
                <span v-if="property.city">, {{ property.city }}</span>
                <span v-if="property.postalCode"> {{ property.postalCode }}</span>
              </p>
            </div>
            <button
              type="button"
              class="action-button"
              :disabled="residentUnitsStore.propertyUnitsPending"
              @click="selectProperty(property.propertyId)"
            >
              Load units
            </button>
          </li>
        </ul>
      </section>

      <section class="panel">
        <h2>Selected property units</h2>

        <p v-if="residentUnitsStore.propertyUnitsPending" class="state-copy">
          Loading property units…
        </p>
        <p v-else-if="!residentUnitsStore.selectedPropertyUnits.length" class="state-copy">
          No units loaded. Search for a property and click “Load units”.
        </p>

        <ul v-else class="list-grid">
          <li
            v-for="unit in residentUnitsStore.selectedPropertyUnits"
            :key="unit.unitId"
            class="list-item"
          >
            <div>
              <strong>Unit {{ unit.unitNr || unit.unitSlug || unit.unitId }}</strong>
              <p v-if="unit.floorNr !== null">Floor: {{ unit.floorNr }}</p>
              <p>Status: {{ unit.isActive ? 'Active' : 'Inactive' }}</p>
            </div>
            <button
              type="button"
              class="action-button"
              :disabled="residentUnitsStore.submitPending"
              @click="applyUnitSelection(unit.unitId)"
            >
              Use unit
            </button>
          </li>
        </ul>
      </section>

      <section class="panel">
        <h2>Create lease</h2>
        <form class="form-grid" @submit.prevent="submitCreateLease">
          <label>
            <span>Unit *</span>
            <select v-model="createForm.unitId" :disabled="residentUnitsStore.submitPending">
              <option value="">Select unit</option>
              <option
                v-for="unit in residentUnitsStore.selectedPropertyUnits"
                :key="unit.unitId"
                :value="unit.unitId"
              >
                {{ unit.unitNr || unit.unitSlug || unit.unitId }}
              </option>
            </select>
            <small v-if="createLocalErrors.unitId || fieldErrorValue('unitId')" class="field-error">
              {{ createLocalErrors.unitId || fieldErrorValue('unitId') }}
            </small>
          </label>

          <label>
            <span>Lease role *</span>
            <select v-model="createForm.leaseRoleId" :disabled="residentUnitsStore.submitPending">
              <option value="">Select lease role</option>
              <option v-for="role in residentUnitsStore.leaseRoles" :key="role.id" :value="role.id">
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
              :disabled="residentUnitsStore.submitPending"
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
              :disabled="residentUnitsStore.submitPending"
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
              :disabled="residentUnitsStore.submitPending"
              type="checkbox"
            />
            <span>Lease is active</span>
          </label>

          <label>
            <span>Notes</span>
            <textarea
              v-model="createForm.notes"
              :disabled="residentUnitsStore.submitPending"
              rows="3"
            />
            <small v-if="fieldErrorValue('notes')" class="field-error">{{
              fieldErrorValue('notes')
            }}</small>
          </label>

          <SubmitButton :pending="residentUnitsStore.submitPending" label="Create lease" />
        </form>
      </section>
    </div>

    <section class="panel">
      <h2>Current leases</h2>

      <p v-if="residentUnitsStore.isLoading" class="state-copy">Loading resident leases…</p>
      <p v-else-if="!residentUnitsStore.leases.length" class="state-copy">
        No leases found for this resident.
      </p>

      <ul v-else class="list-grid">
        <li v-for="lease in residentUnitsStore.leases" :key="lease.leaseId" class="lease-item">
          <header class="lease-header">
            <div>
              <strong
                >{{ lease.propertyName || 'Property' }} / Unit {{ lease.unitName || '—' }}</strong
              >
              <p>Lease id: {{ lease.leaseId }}</p>
            </div>
            <div class="actions-row">
              <button
                v-if="editingLeaseId !== lease.leaseId"
                type="button"
                class="action-button"
                :disabled="residentUnitsStore.submitPending"
                @click="openLeaseEdit(lease.leaseId)"
              >
                Edit
              </button>
              <button
                v-else
                type="button"
                class="action-button"
                :disabled="residentUnitsStore.submitPending"
                @click="closeLeaseEdit"
              >
                Close edit
              </button>
              <button
                type="button"
                class="danger-button"
                :disabled="residentUnitsStore.submitPending"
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
                :disabled="residentUnitsStore.submitPending"
              >
                <option value="">Select lease role</option>
                <option
                  v-for="role in residentUnitsStore.leaseRoles"
                  :key="role.id"
                  :value="role.id"
                >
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
                :disabled="residentUnitsStore.submitPending"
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
                :disabled="residentUnitsStore.submitPending"
                type="date"
              />
              <small v-if="fieldErrorValue('endDate')" class="field-error">
                {{ fieldErrorValue('endDate') }}
              </small>
            </label>

            <label class="checkbox-row">
              <input
                v-model="getEditForm(lease.leaseId).isActive"
                :disabled="residentUnitsStore.submitPending"
                type="checkbox"
              />
              <span>Lease is active</span>
            </label>

            <label>
              <span>Notes</span>
              <textarea
                v-model="getEditForm(lease.leaseId).notes"
                :disabled="residentUnitsStore.submitPending"
                rows="3"
              />
              <small v-if="fieldErrorValue('notes')" class="field-error">
                {{ fieldErrorValue('notes') }}
              </small>
            </label>

            <div class="actions-row">
              <SubmitButton :pending="residentUnitsStore.submitPending" label="Save lease" />
            </div>
          </form>
        </li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
.resident-page {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.resident-page > header,
.resident-page > .page-alert {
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
  gap: 0.875rem;
}

.search-row {
  display: grid;
  grid-template-columns: 1fr auto;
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
  gap: 0.75rem;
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
}

@media (max-width: 760px) {
  .resident-page {
    grid-template-columns: 1fr;
  }

  .search-row {
    grid-template-columns: 1fr;
  }

  .list-item {
    grid-template-columns: 1fr;
  }
}
</style>
