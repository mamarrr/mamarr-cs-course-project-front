import { normalizeApiError } from '@/api/common/apiError'
import { failureResult, successResult, type ApiResult } from '@/api/common/result'
import { HttpClientError, apiClient } from '@/api/http/axiosInstance'
import type {
  CreateResidentLeaseRequestDto,
  DeleteResidentProfileRequestDto,
  ResidentDashboardResponseDto,
  ResidentLeaseCommandResponseDto,
  ResidentProfileResponseDto,
  ResidentPropertySearchResponseDto,
  ResidentPropertyUnitsResponseDto,
  ResidentUnitsBootstrapResponseDto,
  UpdateResidentLeaseRequestDto,
  UpdateResidentProfileRequestDto,
} from '@/api/resident/resident.types'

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

function residentBasePath(companySlug: string, residentIdCode: string): string {
  return `/api/v1/co/${encodeURIComponent(companySlug)}/re/${encodeURIComponent(residentIdCode)}`
}

export const residentClient = {
  getDashboard(
    companySlug: string,
    residentIdCode: string,
  ): Promise<ApiResult<ResidentDashboardResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ResidentDashboardResponseDto>({
        path: `${residentBasePath(companySlug, residentIdCode)}/dashboard`,
      }),
    )
  },

  getProfile(
    companySlug: string,
    residentIdCode: string,
  ): Promise<ApiResult<ResidentProfileResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ResidentProfileResponseDto>({
        path: `${residentBasePath(companySlug, residentIdCode)}/profile`,
      }),
    )
  },

  updateProfile(
    companySlug: string,
    residentIdCode: string,
    payload: UpdateResidentProfileRequestDto,
  ): Promise<ApiResult<ResidentProfileResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ResidentProfileResponseDto>({
        path: `${residentBasePath(companySlug, residentIdCode)}/profile`,
        method: 'PUT',
        body: payload,
      }),
    )
  },

  deleteProfile(
    companySlug: string,
    residentIdCode: string,
    payload: DeleteResidentProfileRequestDto,
  ): Promise<ApiResult<null>> {
    return handleRequest(() =>
      apiClient.request<null>({
        path: `${residentBasePath(companySlug, residentIdCode)}/profile`,
        method: 'DELETE',
        body: payload,
      }),
    )
  },

  getUnitsBootstrap(
    companySlug: string,
    residentIdCode: string,
  ): Promise<ApiResult<ResidentUnitsBootstrapResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ResidentUnitsBootstrapResponseDto>({
        path: `${residentBasePath(companySlug, residentIdCode)}/units`,
      }),
    )
  },

  searchProperties(
    companySlug: string,
    residentIdCode: string,
    searchTerm: string,
  ): Promise<ApiResult<ResidentPropertySearchResponseDto>> {
    const query = searchTerm.trim() ? `?searchTerm=${encodeURIComponent(searchTerm.trim())}` : ''

    return handleRequest(() =>
      apiClient.request<ResidentPropertySearchResponseDto>({
        path: `${residentBasePath(companySlug, residentIdCode)}/property-search${query}`,
      }),
    )
  },

  getPropertyUnits(
    companySlug: string,
    residentIdCode: string,
    propertyId: string,
  ): Promise<ApiResult<ResidentPropertyUnitsResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ResidentPropertyUnitsResponseDto>({
        path: `${residentBasePath(companySlug, residentIdCode)}/properties/${encodeURIComponent(propertyId)}/units`,
      }),
    )
  },

  createLease(
    companySlug: string,
    residentIdCode: string,
    payload: CreateResidentLeaseRequestDto,
  ): Promise<ApiResult<ResidentLeaseCommandResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ResidentLeaseCommandResponseDto>({
        path: `${residentBasePath(companySlug, residentIdCode)}/leases`,
        method: 'POST',
        body: payload,
      }),
    )
  },

  updateLease(
    companySlug: string,
    residentIdCode: string,
    leaseId: string,
    payload: UpdateResidentLeaseRequestDto,
  ): Promise<ApiResult<ResidentLeaseCommandResponseDto>> {
    return handleRequest(() =>
      apiClient.request<ResidentLeaseCommandResponseDto>({
        path: `${residentBasePath(companySlug, residentIdCode)}/leases/${encodeURIComponent(leaseId)}`,
        method: 'PUT',
        body: payload,
      }),
    )
  },

  deleteLease(
    companySlug: string,
    residentIdCode: string,
    leaseId: string,
  ): Promise<ApiResult<null>> {
    return handleRequest(() =>
      apiClient.request<null>({
        path: `${residentBasePath(companySlug, residentIdCode)}/leases/${encodeURIComponent(leaseId)}`,
        method: 'DELETE',
      }),
    )
  },
}
