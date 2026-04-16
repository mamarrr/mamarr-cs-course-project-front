import { normalizeApiError } from '@/api/common/apiError'
import { failureResult, successResult, type ApiResult } from '@/api/common/result'
import { HttpClientError, apiClient } from '@/api/http/axiosInstance'
import type {
  JwtResponseDto,
  LoginRequestDto,
  LogoutRequestDto,
  RegisterRequestDto,
  SpaJwtResponseDto,
  TokenRefreshRequestDto,
} from '@/api/identity/identity.types'

const IDENTITY_API_PATHS = {
  register: '/api/v1/identity/Account/Register',
  login: '/api/v1/identity/Account/Login',
  refresh: '/api/v1/identity/Account/RefreshTokenData',
  logout: '/api/v1/identity/Account/Logout',
} as const

async function handleRequest<TData>(
  request: () => Promise<{ data: TData }>,
): Promise<ApiResult<TData>> {
  try {
    const response = await request()
    return successResult(response.data)
  } catch (error) {
    if (error instanceof HttpClientError) {
      return failureResult(normalizeApiError(error.data))
    }

    return failureResult(normalizeApiError(null))
  }
}

export const identityClient = {
  register(payload: RegisterRequestDto): Promise<ApiResult<SpaJwtResponseDto>> {
    return handleRequest(() =>
      apiClient.request<SpaJwtResponseDto>({
        path: IDENTITY_API_PATHS.register,
        method: 'POST',
        body: payload,
        skipAuth: true,
      }),
    )
  },

  login(payload: LoginRequestDto): Promise<ApiResult<SpaJwtResponseDto>> {
    return handleRequest(() =>
      apiClient.request<SpaJwtResponseDto>({
        path: IDENTITY_API_PATHS.login,
        method: 'POST',
        body: payload,
        skipAuth: true,
      }),
    )
  },

  refreshTokenData(payload: TokenRefreshRequestDto): Promise<ApiResult<JwtResponseDto>> {
    return handleRequest(() =>
      apiClient.request<JwtResponseDto>({
        path: IDENTITY_API_PATHS.refresh,
        method: 'POST',
        body: payload,
        skipAuth: true,
      }),
    )
  },

  logout(payload: LogoutRequestDto): Promise<ApiResult<null>> {
    return handleRequest(() =>
      apiClient.request<null>({
        path: IDENTITY_API_PATHS.logout,
        method: 'POST',
        body: payload,
      }),
    )
  },
}
