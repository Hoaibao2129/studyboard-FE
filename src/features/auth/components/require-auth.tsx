import { Navigate, Outlet, useLocation } from 'react-router'
import { ROUTES } from '../../../lib/routes.ts'
import { useSessionStore } from '../session.store.ts'

/** Layout route: chưa đăng nhập → /login (giữ trang đích để quay lại) */
export function RequireAuth() {
  const user = useSessionStore((s) => s.user)
  const location = useLocation()
  if (!user) {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

/** Layout route: đã đăng nhập thì không vào lại /login */
export function RedirectIfAuthed() {
  const user = useSessionStore((s) => s.user)
  if (user) return <Navigate to={ROUTES.boards} replace />
  return <Outlet />
}
