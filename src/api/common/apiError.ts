export type ApiFieldErrors = Record<string, string[]>

export interface ApiErrorResponse {
  status: number
  error: string
  errorCode?: string
  errors?: ApiFieldErrors
  traceId?: string
}

export interface NormalizedApiError {
  status: number
  message: string
  errorCode?: string
  fieldErrors: ApiFieldErrors
  traceId?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function normalizeFieldErrors(value: unknown): ApiFieldErrors {
  if (!isRecord(value)) {
    return {}
  }

  return Object.entries(value).reduce<ApiFieldErrors>((acc, [key, raw]) => {
    if (Array.isArray(raw)) {
      acc[key] = raw.filter((entry): entry is string => typeof entry === 'string')
    }
    return acc
  }, {})
}

export function normalizeApiError(input: unknown): NormalizedApiError {
  if (!isRecord(input)) {
    return {
      status: 0,
      message: 'Unexpected error',
      fieldErrors: {},
    }
  }

  const status = typeof input.status === 'number' ? input.status : 0
  const message = typeof input.error === 'string' ? input.error : 'Unexpected error'
  const errorCode = typeof input.errorCode === 'string' ? input.errorCode : undefined
  const traceId = typeof input.traceId === 'string' ? input.traceId : undefined
  const fieldErrors = normalizeFieldErrors(input.errors)

  return {
    status,
    message,
    errorCode,
    traceId,
    fieldErrors,
  }
}
