import { useMutation } from '@tanstack/react-query'
import { useSessionStore } from '../session.store.ts'
import { login } from './auth.api.ts'

export function useLogin() {
  const signIn = useSessionStore((s) => s.signIn)
  return useMutation({
    mutationFn: login,
    onSuccess: (data) => signIn(data.user),
  })
}
