import type { NormalizedApiError } from '@/api/common/apiError'

export type ApiResult<TData> =
  | {
      ok: true
      data: TData
      error: null
    }
  | {
      ok: false
      data: null
      error: NormalizedApiError
    }

export function successResult<TData>(data: TData): ApiResult<TData> {
  return {
    ok: true,
    data,
    error: null,
  }
}

export function failureResult(error: NormalizedApiError): ApiResult<never> {
  return {
    ok: false,
    data: null,
    error,
  }
}
