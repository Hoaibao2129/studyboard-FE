export interface User {
  _id: string
  name: string
}

/** Response `POST /auth/login` — GIẢ ĐỊNH, khớp lại theo handoff BE */
export interface LoginResponse {
  user: User
}
