<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useAuthStore } from '@/stores/auth.store'
import { useContextStore } from '@/stores/context.store'
import { useNotifications } from '@/utils/notifications'

const router = useRouter()
const authStore = useAuthStore()
const contextStore = useContextStore()
const notifications = useNotifications()

const loading = ref(false)
const continuePending = ref(false)
const summaryError = ref<string | null>(null)

const contextOptions = computed(() => contextStore.contexts)
const selectedCompanySlug = computed({
  get: () => contextStore.selectedCompanySlug,
  set: (value: string | null) => {
    if (value) {
      contextStore.selectContext(value)
    }
  },
})

async function load(): Promise<void> {
  summaryError.value = null
  loading.value = true

  try {
    const result = await contextStore.loadContexts()
    if (!result.ok) {
      summaryError.value = result.error.message
      return
    }

    if (!contextStore.hasUsableManagementContext) {
      await router.replace({ name: RouteNames.ONBOARDING_CREATE_MANAGEMENT_COMPANY })
    }
  } finally {
    loading.value = false
  }
}

async function continueToWorkspace(): Promise<void> {
  summaryError.value = null

  if (!selectedCompanySlug.value || !contextStore.hasCompanySlug(selectedCompanySlug.value)) {
    summaryError.value = 'Please choose a management company context before continuing.'
    return
  }

  continuePending.value = true
  try {
    notifications.pushToast({
      title: 'Context selected',
      message: 'Opening management workspace.',
      variant: 'success',
    })

    await router.replace(contextStore.resolveWorkspaceRoute(selectedCompanySlug.value))
  } finally {
    continuePending.value = false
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

onMounted(() => {
  void load()
})
</script>

<template>
  <section class="onboarding-card">
    <header>
      <h1>Select management context</h1>
      <p>Choose the management company workspace to continue.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Context loading error"
      :message="summaryError"
      variant="danger"
    />

    <div v-if="loading" class="state-copy">Loading available contexts…</div>

    <div v-else-if="!contextOptions.length" class="state-copy">
      No management company context was found. Create one to proceed.
    </div>

    <form v-else class="context-form" @submit.prevent="continueToWorkspace">
      <label>
        <span>Management company</span>
        <select v-model="selectedCompanySlug" :disabled="continuePending">
          <option v-for="item in contextOptions" :key="item.companySlug" :value="item.companySlug">
            {{ item.displayName }} ({{ item.companySlug }})
          </option>
        </select>
      </label>

      <SubmitButton :pending="continuePending" label="Open workspace" />
    </form>

    <div class="actions">
      <button type="button" class="secondary" :disabled="loading" @click="load">
        Refresh contexts
      </button>
      <button type="button" class="secondary" :disabled="continuePending" @click="logout">
        Logout
      </button>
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

.state-copy {
  color: #374151;
  margin: 0;
  border: 1px dashed #bfd0eb;
  border-radius: 0.625rem;
  background: #f8fbff;
  padding: 0.8rem 0.9rem;
}

.context-form {
  display: grid;
  gap: 0.875rem;
}

label {
  display: grid;
  gap: 0.375rem;
}

select {
  border: 1px solid #bfd0eb;
  border-radius: 0.625rem;
  padding: 0.625rem 0.75rem;
}

select:focus {
  outline: none;
  border-color: #8bb2ff;
  box-shadow: 0 0 0 3px rgba(31, 95, 214, 0.15);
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
