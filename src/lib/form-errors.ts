import { ErrorCode } from '../enums/error-code.ts'
import { ApiError } from './http.ts'

/** details của VALIDATION_FAILED — GIẢ ĐỊNH, khớp lại theo handoff BE */
interface FieldErrorDetail {
  field: string
  message: string
}

function isFieldErrorDetail(value: unknown): value is FieldErrorDetail {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as FieldErrorDetail).field === 'string' &&
    typeof (value as FieldErrorDetail).message === 'string'
  )
}

/**
 * Gán lỗi theo field từ BE vào form. Trả về true nếu đã gán ít nhất 1 lỗi.
 * `setError` nhận tên field dạng string để dùng được với mọi form.
 */
export function applyApiFieldErrors(
  error: unknown,
  setError: (field: string, error: { type: string; message: string }) => void,
): boolean {
  if (!(error instanceof ApiError) || error.code !== ErrorCode.ValidationFailed) return false
  if (!Array.isArray(error.details)) return false
  const details = error.details.filter(isFieldErrorDetail)
  details.forEach((d) => setError(d.field, { type: 'server', message: d.message }))
  return details.length > 0
}
