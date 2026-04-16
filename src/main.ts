import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@/styles/ui-theme.css'

import App from '@/App.vue'
import router from '@/router'
import { setupAuthInterceptor } from '@/api/http/authInterceptor'
import { apiClient } from '@/api/http/axiosInstance'
import { RouteNames } from '@/router/routeNames'
import { useAuthStore } from '@/stores/auth.store'
import { useContextStore } from '@/stores/context.store'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

const authStore = useAuthStore(pinia)
const contextStore = useContextStore(pinia)

authStore.restoreAuthFromPersistence()

setupAuthInterceptor(apiClient, {
  getAccessToken: () => authStore.jwt,
  getRefreshToken: () => authStore.refreshToken,
  refreshAccessToken: (refreshToken) => authStore.refreshAccessToken(refreshToken),
  applyAuthPayload: (payload) => authStore.applyAuthPayload(payload),
  clearAuth: () => authStore.clearAuth(),
  onAuthFailureRedirect: () => {
    void router.push({ name: RouteNames.AUTH_LOGIN })
  },
})

if (authStore.isAuthenticated) {
  const contextsResult = await contextStore.loadContexts()

  if (!contextsResult.ok && contextsResult.error.status === 401) {
    authStore.clearAuth()
  }
}

app.use(router)
await router.isReady()

if (authStore.isAuthenticated) {
  const currentRoute = router.currentRoute.value
  const isGuestRoute = currentRoute.matched.some((record) => Boolean(record.meta.requiresGuest))

  if (isGuestRoute) {
    await router.replace(contextStore.resolveInitialRoute())
  }
}

app.mount('#app')
