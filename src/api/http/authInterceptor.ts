import {
  type HttpClientError,
  type HttpRequestConfig,
  type HttpResponse,
} from '@/api/http/axiosInstance'
import { createRefreshCoordinator } from '@/api/http/refreshCoordinator'

export interface AuthPayload {
  jwt: string
  refreshToken: string
  email?: string
  roles?: string[]
}

export interface AuthInterceptorAdapter {
  addRequestInterceptor: (
    interceptor: (request: HttpRequestConfig) => HttpRequestConfig | Promise<HttpRequestConfig>,
  ) => void
  addResponseErrorInterceptor: (
    interceptor: (
      error: HttpClientError,
      retry: (request: HttpRequestConfig) => Promise<HttpResponse<unknown>>,
    ) => HttpResponse<unknown> | Promise<HttpResponse<unknown>>,
  ) => void
}

export interface AuthInterceptorOptions {
  getAccessToken: () => string | null
  getRefreshToken: () => string | null
  refreshAccessToken: (refreshToken: string) => Promise<AuthPayload>
  applyAuthPayload: (payload: AuthPayload) => void
  clearAuth: () => void
  onAuthFailureRedirect: () => void
}

const refreshCoordinator = createRefreshCoordinator<AuthPayload>()

export function setupAuthInterceptor(
  client: AuthInterceptorAdapter,
  options: AuthInterceptorOptions,
): void {
  client.addRequestInterceptor((request) => {
    if (request.skipAuth) {
      return request
    }

    const token = options.getAccessToken()
    if (!token) {
      return request
    }

    return {
      ...request,
      headers: {
        ...request.headers,
        Authorization: `Bearer ${token}`,
      },
    }
  })

  client.addResponseErrorInterceptor(async (error, retry) => {
    if (error.status !== 401 || error.request._retry || error.request.skipAuth) {
      throw error
    }

    const refreshToken = options.getRefreshToken()
    if (!refreshToken) {
      options.clearAuth()
      options.onAuthFailureRedirect()
      throw error
    }

    try {
      const payload = await refreshCoordinator.runSingleFlight(() =>
        options.refreshAccessToken(refreshToken),
      )
      options.applyAuthPayload(payload)

      return retry({
        ...error.request,
        _retry: true,
      })
    } catch {
      options.clearAuth()
      options.onAuthFailureRedirect()
      throw error
    }
  })
}
