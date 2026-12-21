import { http } from '../../../lib/http.ts'
import type { LoginResponse } from '../types.ts'

export async function login() {
  const { data } = await http.post<LoginResponse>('/auth/login', {})
  return data
}
