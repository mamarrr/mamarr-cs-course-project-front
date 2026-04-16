import { normalizeApiError } from '@/api/common/apiError'
import { failureResult, successResult, type ApiResult } from '@/api/common/result'
import { HttpClientError, apiClient } from '@/api/http/axiosInstance'
import type {
  CreateManagementCustomerRequestDto,
  CreateManagementCustomerResponseDto,
  CreateManagementResidentRequestDto,
  CreateManagementResidentResponseDto,
  ManagementCustomersResponseDto,
  ManagementResidentsResponseDto,
} from '@/api/management/management.types'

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

export const managementClient = {
  getCustomers(companySlug: string): Promise<ApiResult<ManagementCustomersResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ManagementCustomersResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu`,
      }),
    )
  },

  createCustomer(
    companySlug: string,
    payload: CreateManagementCustomerRequestDto,
  ): Promise<ApiResult<CreateManagementCustomerResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CreateManagementCustomerResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu`,
        method: 'POST',
        body: payload,
      }),
    )
  },

  getResidents(companySlug: string): Promise<ApiResult<ManagementResidentsResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ManagementResidentsResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/re`,
      }),
    )
  },

  createResident(
    companySlug: string,
    payload: CreateManagementResidentRequestDto,
  ): Promise<ApiResult<CreateManagementResidentResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CreateManagementResidentResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/re`,
        method: 'POST',
        body: payload,
      }),
    )
  },
}
