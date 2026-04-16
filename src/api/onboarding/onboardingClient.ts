import { normalizeApiError } from '@/api/common/apiError'
import { failureResult, successResult, type ApiResult } from '@/api/common/result'
import { HttpClientError, apiClient } from '@/api/http/axiosInstance'
import type {
  CreateManagementCompanyRequestDto,
  CreateManagementCompanyResponseDto,
  OnboardingContextsResponseDto,
} from '@/api/onboarding/onboarding.types'

const ONBOARDING_API_PATHS = {
  contexts: '/api/v1/onboarding/contexts',
  managementCompanies: '/api/v1/onboarding/management-companies',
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

export const onboardingClient = {
  getContexts(): Promise<ApiResult<OnboardingContextsResponseDto>> {
    return handleRequest(() =>
      apiClient.request<OnboardingContextsResponseDto>({
        path: ONBOARDING_API_PATHS.contexts,
      }),
    )
  },

  createManagementCompany(
    payload: CreateManagementCompanyRequestDto,
  ): Promise<ApiResult<CreateManagementCompanyResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CreateManagementCompanyResponseDto>({
        path: ONBOARDING_API_PATHS.managementCompanies,
        method: 'POST',
        body: payload,
      }),
    )
  },
}
