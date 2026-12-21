import { ErrorCode } from '../enums/error-code.ts'
import { ApiError } from './http.ts'

const MESSAGES: Partial<Record<string, string>> = {
  [ErrorCode.NetworkError]: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',
  [ErrorCode.Unauthorized]: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  [ErrorCode.NotFound]: 'Không tìm thấy dữ liệu.',
  [ErrorCode.InternalError]: 'Máy chủ gặp lỗi. Vui lòng thử lại sau.',
}

export const FALLBACK_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.'

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return MESSAGES[error.code] ?? (error.message || FALLBACK_ERROR_MESSAGE)
  }
  return FALLBACK_ERROR_MESSAGE
}

export function isApiError(error: unknown, code: ErrorCode): error is ApiError {
  return error instanceof ApiError && error.code === code
}
