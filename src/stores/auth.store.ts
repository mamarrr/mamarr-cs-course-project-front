import { defineStore } from 'pinia'
import { failureResult, successResult, type ApiResult } from '@/api/common/result'
import { identityClient } from '@/api/identity/identityClient'
import type {
  LoginRequestDto,
  RegisterRequestDto,
  SpaJwtResponseDto,
} from '@/api/identity/identity.types'
import type { AuthPayload } from '@/api/http/authInterceptor'
import { useContextStore } from '@/stores/context.store'

const AUTH_STORAGE_KEY = 'aptcrm.auth.v1'

interface PersistedAuthState {
  jwt: string
  refreshToken: string
  email: string | null
  roles: string[]
}

function readPersistedAuthState(): PersistedAuthState | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as Partial<PersistedAuthState>
    if (typeof parsed.jwt !== 'string' || parsed.jwt.length === 0) {
      return null
    }

    if (typeof parsed.refreshToken !== 'string' || parsed.refreshToken.length === 0) {
      return null
    }

    return {
      jwt: parsed.jwt,
      refreshToken: parsed.refreshToken,
      email: typeof parsed.email === 'string' ? parsed.email : null,
      roles: Array.isArray(parsed.roles)
        ? parsed.roles.filter((item): item is string => typeof item === 'string')
        : [],
    }
  } catch {
    return null
  }
}

function persistAuthState(value: PersistedAuthState | null): void {
  try {
    if (!value) {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      return
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(value))
  } catch {
    // ignore persistence errors
  }
}

function toAuthPayloadFromSpaResponse(input: SpaJwtResponseDto): AuthPayload | null {
  if (typeof input.jwt !== 'string' || input.jwt.length === 0) {
    return null
  }

  if (typeof input.refreshToken !== 'string' || input.refreshToken.length === 0) {
    return null
  }

  return {
    jwt: input.jwt,
    refreshToken: input.refreshToken,
    email: typeof input.email === 'string' ? input.email : undefined,
    roles: Array.isArray(input.roles)
      ? input.roles.filter((item): item is string => typeof item === 'string')
      : [],
  }
}

export interface AuthState {
  jwt: string | null
  refreshToken: string | null
  email: string | null
  roles: string[]
  isAuthenticated: boolean
  isRefreshing: boolean
  hasRestoredSession: boolean
}

export const useAuthStore = defineStore('authStore', {
  state: (): AuthState => ({
    jwt: null,
    refreshToken: null,
    email: null,
    roles: [],
    isAuthenticated: false,
    isRefreshing: false,
    hasRestoredSession: false,
  }),
  actions: {
    restoreAuthFromPersistence(): void {
      const persisted = readPersistedAuthState()
      if (!persisted) {
        this.hasRestoredSession = true
        return
      }

      this.jwt = persisted.jwt
      this.refreshToken = persisted.refreshToken
      this.email = persisted.email
      this.roles = persisted.roles
      this.isAuthenticated = true
      this.hasRestoredSession = true
    },

    applyAuthPayload(payload: AuthPayload): void {
      this.jwt = payload.jwt
      this.refreshToken = payload.refreshToken
      this.email = payload.email ?? null
      this.roles = payload.roles ?? []
      this.isAuthenticated = Boolean(payload.jwt && payload.refreshToken)

      persistAuthState(
        this.isAuthenticated && this.jwt && this.refreshToken
          ? {
              jwt: this.jwt,
              refreshToken: this.refreshToken,
              email: this.email,
              roles: this.roles,
            }
          : null,
      )
    },

    async login(payload: LoginRequestDto): Promise<ApiResult<SpaJwtResponseDto>> {
      const result = await identityClient.login(payload)
      if (!result.ok) {
        return result
      }

      const authPayload = toAuthPayloadFromSpaResponse(result.data)
      if (!authPayload) {
        return failureResult({
          status: 0,
          message: 'Authentication response did not contain valid tokens.',
          fieldErrors: {},
        })
      }

      this.applyAuthPayload(authPayload)
      const contextStore = useContextStore()
      contextStore.setFromOnboardingSnapshot(result.data.onboarding)

      if (!contextStore.hasUsableManagementContext) {
        await contextStore.loadContexts()
      }

      return successResult(result.data)
    },

    async register(payload: RegisterRequestDto): Promise<ApiResult<SpaJwtResponseDto>> {
      const result = await identityClient.register(payload)
      if (!result.ok) {
        return result
      }

      const authPayload = toAuthPayloadFromSpaResponse(result.data)
      if (!authPayload) {
        return failureResult({
          status: 0,
          message: 'Registration response did not contain valid tokens.',
          fieldErrors: {},
        })
      }

      this.applyAuthPayload(authPayload)
      const contextStore = useContextStore()
      contextStore.setFromOnboardingSnapshot(result.data.onboarding)

      if (!contextStore.hasUsableManagementContext) {
        await contextStore.loadContexts()
      }

      return successResult(result.data)
    },

    async refreshAccessToken(refreshToken: string): Promise<AuthPayload> {
      this.isRefreshing = true
      try {
        if (!this.jwt) {
          throw new Error('No JWT available for refresh.')
        }

        const result = await identityClient.refreshTokenData({
          jwt: this.jwt,
          refreshToken,
        })

        if (!result.ok) {
          throw new Error(result.error.message)
        }

        if (typeof result.data.jwt !== 'string' || result.data.jwt.length === 0) {
          throw new Error('Refresh response did not contain a valid JWT token.')
        }

        if (typeof result.data.refreshToken !== 'string' || result.data.refreshToken.length === 0) {
          throw new Error('Refresh response did not contain a valid refresh token.')
        }

        const nextPayload: AuthPayload = {
          jwt: result.data.jwt,
          refreshToken: result.data.refreshToken,
          email: this.email ?? undefined,
          roles: this.roles,
        }

        this.applyAuthPayload(nextPayload)
        return nextPayload
      } finally {
        this.isRefreshing = false
      }
    },

    async logout(): Promise<void> {
      const currentRefreshToken = this.refreshToken

      if (currentRefreshToken) {
        try {
          await identityClient.logout({ refreshToken: currentRefreshToken })
        } catch {
          // logout endpoint failure should not block local sign-out
        }
      }

      this.clearAuth()
    },

    clearAuth(): void {
      this.jwt = null
      this.refreshToken = null
      this.email = null
      this.roles = []
      this.isAuthenticated = false
      this.isRefreshing = false
      this.hasRestoredSession = true
      persistAuthState(null)

      const contextStore = useContextStore()
      contextStore.clearContexts()
    },
  },
})
