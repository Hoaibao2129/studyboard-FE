// Mirror ErrorCode của BE — GIẢ ĐỊNH, cập nhật theo file handoff API khi BE xong.
export const ErrorCode = {
  ValidationFailed: 'VALIDATION_FAILED',
  NotFound: 'NOT_FOUND',
  Unauthorized: 'UNAUTHORIZED',
  InternalError: 'INTERNAL_ERROR',
  NetworkError: 'NETWORK_ERROR',
} as const
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode]
