
export type ApiHealth =
  | { status: 'ok' }
  | { status: 'unavailable'; message: string }

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  token?: string | null
}

export async function requestApi<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, token, headers: customHeaders, ...requestOptions } = options

  const headers = new Headers(customHeaders)
  headers.set('Accept', 'application/json')

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(path, {
    ...requestOptions,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  let result: unknown = null

  try {
    result = await response.json()
  } catch {
    // Một số phản hồi từ máy chủ không có nội dung JSON.
  }

  if (!response.ok) {
    let message = `Yêu cầu thất bại (HTTP ${response.status})`

    if (
      typeof result === 'object' &&
      result !== null &&
      'message' in result &&
      typeof result.message === 'string'
    ) {
      message = result.message
    }

    throw new ApiError(message, response.status)
  }

  return result as T
}

export async function fetchApiHealth(signal: AbortSignal): Promise<ApiHealth> {
  try {
    const response = await fetch('/api/health', { signal })

    if (!response.ok) {
      throw new Error(`API trả về mã HTTP ${response.status}`)
    }

    const result: unknown = await response.json()

    if (
      typeof result === 'object' &&
      result !== null &&
      'status' in result &&
      result.status === 'ok'
    ) {
      return { status: 'ok' }
    }

    throw new Error('API trả về dữ liệu trạng thái không hợp lệ')
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }

    return {
      status: 'unavailable',
      message: error instanceof Error ? error.message : 'Không thể kết nối API',
    }
  }
}
