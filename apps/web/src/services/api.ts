export type ApiHealth =
  | { status: 'ok' }
  | { status: 'unavailable'; message: string }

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
      message:
        error instanceof Error ? error.message : 'Không thể kết nối API',
    }
  }
}
