export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface HttpRequestConfig {
  path: string
  method?: HttpMethod
  headers?: Record<string, string>
  body?: unknown
  skipAuth?: boolean
  _retry?: boolean
}

export interface HttpResponse<TData> {
  status: number
  data: TData
}

export class HttpClientError extends Error {
  public readonly status: number
  public readonly data: unknown
  public readonly request: HttpRequestConfig

  public constructor(message: string, status: number, data: unknown, request: HttpRequestConfig) {
    super(message)
    this.name = 'HttpClientError'
    this.status = status
    this.data = data
    this.request = request
  }
}

type RequestInterceptor = (
  request: HttpRequestConfig,
) => HttpRequestConfig | Promise<HttpRequestConfig>

type ResponseErrorInterceptor = (
  error: HttpClientError,
  retry: (request: HttpRequestConfig) => Promise<HttpResponse<unknown>>,
) => HttpResponse<unknown> | Promise<HttpResponse<unknown>>

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''
const HTTP_DEBUG = import.meta.env.DEV

function debugLog(message: string, details?: Record<string, unknown>): void {
  if (!HTTP_DEBUG) {
    return
  }

  if (details) {
    console.info(`[http] ${message}`, details)
    return
  }

  console.info(`[http] ${message}`)
}

function debugError(message: string, details?: Record<string, unknown>): void {
  if (!HTTP_DEBUG) {
    return
  }

  if (details) {
    console.error(`[http] ${message}`, details)
    return
  }

  console.error(`[http] ${message}`)
}

class ApiClient {
  private readonly requestInterceptors: RequestInterceptor[] = []
  private readonly responseErrorInterceptors: ResponseErrorInterceptor[] = []

  public addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor)
  }

  public addResponseErrorInterceptor(interceptor: ResponseErrorInterceptor): void {
    this.responseErrorInterceptors.push(interceptor)
  }

  public async request<TData>(input: HttpRequestConfig): Promise<HttpResponse<TData>> {
    return this.performRequest<TData>(input)
  }

  private async performRequest<TData>(initial: HttpRequestConfig): Promise<HttpResponse<TData>> {
    let request = initial

    for (const interceptor of this.requestInterceptors) {
      request = await interceptor(request)
    }

    const url = `${API_BASE_URL}${request.path}`
    const method = request.method ?? 'GET'

    debugLog('sending request', {
      method,
      url,
      skipAuth: Boolean(request.skipAuth),
      hasAuthorizationHeader: Boolean(request.headers?.Authorization),
    })

    let response: Response
    try {
      response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...request.headers,
        },
        body: request.body !== undefined ? JSON.stringify(request.body) : undefined,
      })
    } catch (error) {
      debugError('network-level request failure before HTTP response', {
        method,
        url,
        error,
      })
      throw error
    }

    debugLog('received response', {
      method,
      url,
      status: response.status,
      ok: response.ok,
    })

    const rawData: unknown = await response
      .text()
      .then((text) => (text ? (JSON.parse(text) as unknown) : null))
      .catch(() => null)

    if (response.ok) {
      return {
        status: response.status,
        data: rawData as TData,
      }
    }

    const error = new HttpClientError('Request failed', response.status, rawData, request)

    for (const interceptor of this.responseErrorInterceptors) {
      try {
        const handled = await interceptor(error, (retryRequest) =>
          this.performRequest(retryRequest),
        )
        return handled as HttpResponse<TData>
      } catch {
        // continue to next response error interceptor
      }
    }

    throw error
  }
}

export const apiClient = new ApiClient()
