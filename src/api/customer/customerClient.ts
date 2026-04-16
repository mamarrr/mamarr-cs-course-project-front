import { normalizeApiError } from '@/api/common/apiError'
import { failureResult, successResult, type ApiResult } from '@/api/common/result'
import { HttpClientError, apiClient } from '@/api/http/axiosInstance'
import type {
  CreateCustomerPropertyRequestDto,
  CreateCustomerPropertyResponseDto,
  CustomerDashboardResponseDto,
  CustomerProfileResponseDto,
  CustomerPropertiesResponseDto,
  DeleteCustomerProfileRequestDto,
  UpdateCustomerProfileRequestDto,
} from '@/api/customer/customer.types'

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

export const customerClient = {
  getDashboard(
    companySlug: string,
    customerSlug: string,
  ): Promise<ApiResult<CustomerDashboardResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CustomerDashboardResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/dashboard`,
      }),
    )
  },

  getProfile(
    companySlug: string,
    customerSlug: string,
  ): Promise<ApiResult<CustomerProfileResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CustomerProfileResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/profile`,
      }),
    )
  },

  updateProfile(
    companySlug: string,
    customerSlug: string,
    payload: UpdateCustomerProfileRequestDto,
  ): Promise<ApiResult<CustomerProfileResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CustomerProfileResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/profile`,
        method: 'PUT',
        body: payload,
      }),
    )
  },

  deleteProfile(
    companySlug: string,
    customerSlug: string,
    payload: DeleteCustomerProfileRequestDto,
  ): Promise<ApiResult<null>> {
    return handleRequest(() =>
      apiClient.request<null>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/profile`,
        method: 'DELETE',
        body: payload,
      }),
    )
  },

  getProperties(
    companySlug: string,
    customerSlug: string,
  ): Promise<ApiResult<CustomerPropertiesResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CustomerPropertiesResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr`,
      }),
    )
  },

  createProperty(
    companySlug: string,
    customerSlug: string,
    payload: CreateCustomerPropertyRequestDto,
  ): Promise<ApiResult<CreateCustomerPropertyResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CreateCustomerPropertyResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr`,
        method: 'POST',
        body: payload,
      }),
    )
  },
}
