import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ErrorCode } from '../enums/error-code.ts'
import { isApiError } from './error-messages.ts'

let unauthorizedHandler: (() => void) | null = null

/** app/ đăng ký hành động khi BE trả UNAUTHORIZED (lib không biết feature auth). */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

function handleError(error: unknown) {
  if (isApiError(error, ErrorCode.Unauthorized)) unauthorizedHandler?.()
}

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: { retry: 1, refetchOnWindowFocus: false },
    },
  })
}

export const queryClient = createQueryClient()
