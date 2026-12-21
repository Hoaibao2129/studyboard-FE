import { describe, expect, it, vi } from 'vitest'
import { ErrorCode } from '../enums/error-code.ts'
import { FALLBACK_ERROR_MESSAGE, getErrorMessage } from './error-messages.ts'
import { applyApiFieldErrors } from './form-errors.ts'
import { ApiError } from './http.ts'

describe('getErrorMessage', () => {
  it('dùng message theo code nếu có trong map', () => {
    expect(getErrorMessage(new ApiError(0, ErrorCode.NetworkError, 'x'))).toMatch(/Không kết nối/)
  })

  it('dùng message của BE khi code không có trong map', () => {
    expect(getErrorMessage(new ApiError(409, 'BOARD_DUPLICATED', 'Tên đã tồn tại'))).toBe('Tên đã tồn tại')
  })

  it('lỗi không phải ApiError → message chung', () => {
    expect(getErrorMessage(new Error('boom'))).toBe(FALLBACK_ERROR_MESSAGE)
  })
})

describe('applyApiFieldErrors', () => {
  it('gán lỗi theo field của VALIDATION_FAILED', () => {
    const setError = vi.fn()
    const error = new ApiError(400, ErrorCode.ValidationFailed, 'invalid', [
      { field: 'title', message: 'Tên đã tồn tại' },
    ])
    expect(applyApiFieldErrors(error, setError)).toBe(true)
    expect(setError).toHaveBeenCalledWith('title', { type: 'server', message: 'Tên đã tồn tại' })
  })

  it('bỏ qua lỗi khác', () => {
    const setError = vi.fn()
    expect(applyApiFieldErrors(new ApiError(500, ErrorCode.InternalError, 'x'), setError)).toBe(false)
    expect(setError).not.toHaveBeenCalled()
  })
})
