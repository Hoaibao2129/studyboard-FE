import axios, { AxiosError } from 'axios'

/** Lỗi chuẩn hoá từ format lỗi của BE: { statusCode, code, message, details } */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

interface BeErrorBody {
  statusCode?: number
  code?: string
  message?: string
  details?: unknown
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<BeErrorBody>) => {
    const body = error.response?.data
    return Promise.reject(
      new ApiError(
        error.response?.status ?? 0,
        body?.code ?? 'NETWORK_ERROR',
        body?.message ?? error.message,
        body?.details,
      ),
    )
  },
)
