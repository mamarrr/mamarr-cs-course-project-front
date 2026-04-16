<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import PageAlert from '@/components/feedback/PageAlert.vue'
import SubmitButton from '@/components/forms/SubmitButton.vue'
import { RouteNames } from '@/router/routeNames'
import { useAuthStore } from '@/stores/auth.store'
import { useContextStore } from '@/stores/context.store'
import { useNotifications } from '@/utils/notifications'

interface LoginForm {
  email: string
  password: string
}

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const contextStore = useContextStore()
const notifications = useNotifications()

const form = reactive<LoginForm>({
  email: '',
  password: '',
})

const fieldErrors = reactive<Record<string, string>>({
  email: '',
  password: '',
})

const summaryError = ref<string | null>(null)
const pending = ref(false)

const redirectTarget = computed(() => {
  return typeof route.query.redirect === 'string' ? route.query.redirect : null
})

function validate(): boolean {
  fieldErrors.email = ''
  fieldErrors.password = ''

  if (!form.email.trim()) {
    fieldErrors.email = 'Email is required.'
  }

  if (!form.password.trim()) {
    fieldErrors.password = 'Password is required.'
  }

  return !fieldErrors.email && !fieldErrors.password
}

async function submit(): Promise<void> {
  summaryError.value = null

  if (!validate()) {
    summaryError.value = 'Please fix the highlighted fields before continuing.'
    return
  }

  pending.value = true
  try {
    const result = await authStore.login({
      email: form.email.trim(),
      password: form.password,
    })

    if (!result.ok) {
      fieldErrors.email = result.error.fieldErrors.email?.[0] ?? ''
      fieldErrors.password = result.error.fieldErrors.password?.[0] ?? ''
      summaryError.value = result.error.message

      notifications.pushToast({
        title: 'Login failed',
        message: result.error.message,
        variant: 'danger',
      })
      return
    }

    notifications.pushToast({
      title: 'Welcome back',
      message: 'Login succeeded.',
      variant: 'success',
    })

    if (redirectTarget.value) {
      await router.replace(redirectTarget.value)
      return
    }

    await router.replace(contextStore.resolveInitialRoute())
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <section class="auth-card">
    <header>
      <h1>Login</h1>
      <p>Sign in with your account to continue.</p>
    </header>

    <PageAlert v-if="summaryError" title="Sign-in error" :message="summaryError" variant="danger" />

    <form class="auth-form" @submit.prevent="submit">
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
          autocomplete="current-password"
          :disabled="pending"
        />
        <small v-if="fieldErrors.password" class="field-error">{{ fieldErrors.password }}</small>
      </label>

      <SubmitButton :pending="pending" label="Login" />
    </form>

    <p class="auth-switch">
      Need an account?
      <RouterLink :to="{ name: RouteNames.AUTH_REGISTER }">Register</RouterLink>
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
