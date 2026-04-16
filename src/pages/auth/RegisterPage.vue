<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useAuthStore } from '@/stores/auth.store'
import { useContextStore } from '@/stores/context.store'
import { useNotifications } from '@/utils/notifications'

interface RegisterForm {
  firstname: string
  lastname: string
  email: string
  password: string
}

const router = useRouter()
const authStore = useAuthStore()
const contextStore = useContextStore()
const notifications = useNotifications()

const form = reactive<RegisterForm>({
  firstname: '',
  lastname: '',
  email: '',
  password: '',
})

const fieldErrors = reactive<Record<string, string>>({
  firstname: '',
  lastname: '',
  email: '',
  password: '',
})

const summaryError = ref<string | null>(null)
const pending = ref(false)

function validate(): boolean {
  fieldErrors.firstname = ''
  fieldErrors.lastname = ''
  fieldErrors.email = ''
  fieldErrors.password = ''

  if (!form.firstname.trim()) {
    fieldErrors.firstname = 'First name is required.'
  }

  if (!form.lastname.trim()) {
    fieldErrors.lastname = 'Last name is required.'
  }

  if (!form.email.trim()) {
    fieldErrors.email = 'Email is required.'
  }

  if (!form.password.trim()) {
    fieldErrors.password = 'Password is required.'
  }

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
    const result = await authStore.register({
      firstname: form.firstname.trim(),
      lastname: form.lastname.trim(),
      email: form.email.trim(),
      password: form.password,
    })

    if (!result.ok) {
      fieldErrors.firstname = result.error.fieldErrors.firstname?.[0] ?? ''
      fieldErrors.lastname = result.error.fieldErrors.lastname?.[0] ?? ''
      fieldErrors.email = result.error.fieldErrors.email?.[0] ?? ''
      fieldErrors.password = result.error.fieldErrors.password?.[0] ?? ''
      summaryError.value = result.error.message

      notifications.pushToast({
        title: 'Registration failed',
        message: result.error.message,
        variant: 'danger',
      })
      return
    }

    notifications.pushToast({
      title: 'Account created',
      message: 'Registration succeeded.',
      variant: 'success',
    })

    await router.replace(contextStore.resolveInitialRoute())
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <section class="auth-card">
    <header>
      <h1>Register</h1>
      <p>Create your account to start onboarding.</p>
    </header>

    <PageAlert
      v-if="summaryError"
      title="Registration error"
      :message="summaryError"
      variant="danger"
    />

    <form class="auth-form" @submit.prevent="submit">
      <label>
        <span>First name</span>
        <input v-model="form.firstname" type="text" autocomplete="given-name" :disabled="pending" />
        <small v-if="fieldErrors.firstname" class="field-error">{{ fieldErrors.firstname }}</small>
      </label>

      <label>
        <span>Last name</span>
        <input v-model="form.lastname" type="text" autocomplete="family-name" :disabled="pending" />
        <small v-if="fieldErrors.lastname" class="field-error">{{ fieldErrors.lastname }}</small>
      </label>

      <label>
        <span>Email</span>
        <input v-model="form.email" type="email" autocomplete="email" :disabled="pending" />
        <small v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</small>
      </label>

      <label>
        <span>Password</span>
        <input
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          :disabled="pending"
        />
        <small v-if="fieldErrors.password" class="field-error">{{ fieldErrors.password }}</small>
      </label>

      <SubmitButton :pending="pending" label="Create account" />
    </form>

    <p class="auth-switch">
      Already have an account?
      <RouterLink :to="{ name: RouteNames.AUTH_LOGIN }">Login</RouterLink>
    </p>
  </section>
</template>

<style scoped>
.auth-card {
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
  font-size: 1.35rem;
}

p {
  margin: 0.375rem 0 0;
  color: #4b5563;
}

.auth-form {
  display: grid;
  gap: 0.875rem;
}

label {
  display: grid;
  gap: 0.375rem;
}

input {
  border: 1px solid #bfd0eb;
  border-radius: 0.625rem;
  padding: 0.625rem 0.75rem;
}

input:focus {
  outline: none;
  border-color: #8bb2ff;
  box-shadow: 0 0 0 3px rgba(31, 95, 214, 0.15);
}

.field-error {
  color: #b91c1c;
}

.auth-switch {
  margin: 0;
  color: #4b5563;
}
</style>
