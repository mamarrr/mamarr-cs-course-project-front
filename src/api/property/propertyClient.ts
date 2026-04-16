import { normalizeApiError } from '@/api/common/apiError'
import { failureResult, successResult, type ApiResult } from '@/api/common/result'
import { HttpClientError, apiClient } from '@/api/http/axiosInstance'
import type {
  CreatePropertyUnitRequestDto,
  CreatePropertyUnitResponseDto,
  DeletePropertyProfileRequestDto,
  PropertyDashboardResponseDto,
  PropertyProfileResponseDto,
  PropertyUnitsResponseDto,
  UpdatePropertyProfileRequestDto,
} from '@/api/property/property.types'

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

export const propertyClient = {
  getDashboard(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
  ): Promise<ApiResult<PropertyDashboardResponseDto>> {
    return handleRequest(() =>
      apiClient.request<PropertyDashboardResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr/${encodeURIComponent(propertySlug)}/dashboard`,
      }),
    )
  },

  getProfile(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
  ): Promise<ApiResult<PropertyProfileResponseDto>> {
    return handleRequest(() =>
      apiClient.request<PropertyProfileResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr/${encodeURIComponent(propertySlug)}/profile`,
      }),
    )
  },

  updateProfile(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    payload: UpdatePropertyProfileRequestDto,
  ): Promise<ApiResult<PropertyProfileResponseDto>> {
    return handleRequest(() =>
      apiClient.request<PropertyProfileResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr/${encodeURIComponent(propertySlug)}/profile`,
        method: 'PUT',
        body: payload,
      }),
    )
  },

  deleteProfile(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    payload: DeletePropertyProfileRequestDto,
  ): Promise<ApiResult<null>> {
    return handleRequest(() =>
      apiClient.request<null>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr/${encodeURIComponent(propertySlug)}/profile`,
        method: 'DELETE',
        body: payload,
      }),
    )
  },

  getUnits(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
  ): Promise<ApiResult<PropertyUnitsResponseDto>> {
    return handleRequest(() =>
      apiClient.request<PropertyUnitsResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr/${encodeURIComponent(propertySlug)}/un`,
      }),
    )
  },

  createUnit(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    payload: CreatePropertyUnitRequestDto,
  ): Promise<ApiResult<CreatePropertyUnitResponseDto>> {
    return handleRequest(() =>
      apiClient.request<CreatePropertyUnitResponseDto>({
        path: `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr/${encodeURIComponent(propertySlug)}/un`,
        method: 'POST',
        body: payload,
      }),
    )
  },
}
