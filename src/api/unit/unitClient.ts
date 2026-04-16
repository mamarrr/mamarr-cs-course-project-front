import { normalizeApiError } from '@/api/common/apiError'
import { failureResult, successResult, type ApiResult } from '@/api/common/result'
import { HttpClientError, apiClient } from '@/api/http/axiosInstance'
import type {
  CreateUnitLeaseRequestDto,
  DeleteUnitProfileRequestDto,
  UnitDashboardResponseDto,
  UnitLeaseCommandResponseDto,
  UnitProfileResponseDto,
  UnitResidentSearchResponseDto,
  UnitTenantsBootstrapResponseDto,
  UpdateUnitLeaseRequestDto,
  UpdateUnitProfileRequestDto,
} from '@/api/unit/unit.types'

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

function unitBasePath(
  companySlug: string,
  customerSlug: string,
  propertySlug: string,
  unitSlug: string,
): string {
  return `/api/v1/co/${encodeURIComponent(companySlug)}/cu/${encodeURIComponent(customerSlug)}/pr/${encodeURIComponent(propertySlug)}/un/${encodeURIComponent(unitSlug)}`
}

export const unitClient = {
  getDashboard(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
  ): Promise<ApiResult<UnitDashboardResponseDto>> {
    return handleRequest(() =>
      apiClient.request<UnitDashboardResponseDto>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/dashboard`,
      }),
    )
  },

  getProfile(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
  ): Promise<ApiResult<UnitProfileResponseDto>> {
    return handleRequest(() =>
      apiClient.request<UnitProfileResponseDto>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/profile`,
      }),
    )
  },

  updateProfile(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
    payload: UpdateUnitProfileRequestDto,
  ): Promise<ApiResult<UnitProfileResponseDto>> {
    return handleRequest(() =>
      apiClient.request<UnitProfileResponseDto>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/profile`,
        method: 'PUT',
        body: payload,
      }),
    )
  },

  deleteProfile(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
    payload: DeleteUnitProfileRequestDto,
  ): Promise<ApiResult<null>> {
    return handleRequest(() =>
      apiClient.request<null>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/profile`,
        method: 'DELETE',
        body: payload,
      }),
    )
  },

  getTenantsBootstrap(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
  ): Promise<ApiResult<UnitTenantsBootstrapResponseDto>> {
    return handleRequest(() =>
      apiClient.request<UnitTenantsBootstrapResponseDto>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/tenants`,
      }),
    )
  },

  searchResidents(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
    searchTerm: string,
  ): Promise<ApiResult<UnitResidentSearchResponseDto>> {
    const query = searchTerm.trim() ? `?searchTerm=${encodeURIComponent(searchTerm.trim())}` : ''

    return handleRequest(() =>
      apiClient.request<UnitResidentSearchResponseDto>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/resident-search${query}`,
      }),
    )
  },

  createLease(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
    payload: CreateUnitLeaseRequestDto,
  ): Promise<ApiResult<UnitLeaseCommandResponseDto>> {
    return handleRequest(() =>
      apiClient.request<UnitLeaseCommandResponseDto>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/leases`,
        method: 'POST',
        body: payload,
      }),
    )
  },

  updateLease(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
    leaseId: string,
    payload: UpdateUnitLeaseRequestDto,
  ): Promise<ApiResult<UnitLeaseCommandResponseDto>> {
    return handleRequest(() =>
      apiClient.request<UnitLeaseCommandResponseDto>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/leases/${encodeURIComponent(leaseId)}`,
        method: 'PUT',
        body: payload,
      }),
    )
  },

  deleteLease(
    companySlug: string,
    customerSlug: string,
    propertySlug: string,
    unitSlug: string,
    leaseId: string,
  ): Promise<ApiResult<null>> {
    return handleRequest(() =>
      apiClient.request<null>({
        path: `${unitBasePath(companySlug, customerSlug, propertySlug, unitSlug)}/leases/${encodeURIComponent(leaseId)}`,
        method: 'DELETE',
      }),
    )
  },
}
