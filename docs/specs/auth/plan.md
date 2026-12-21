# Plan — Đăng nhập (v1)

## Design
- Route: `/login` → `src/pages/login-page.tsx`. Các route còn lại bọc `RequireAuth` (layout route trong `src/app/router.tsx`).
- Feature: `src/features/auth/`
- API dùng (giả định, mock MSW): `POST /auth/login` · body `{}` · `{ user: User }` · lỗi: hiển thị `getErrorMessage`.
- Type: `User { _id: string; name: string }`
- Store: `features/auth/session.store.ts` — Zustand `persist` (`study-board-session`): `{ user: User | null; signIn(user); signOut() }`.
- Query hook: `useLogin()` (mutation) → `signIn(user)` → navigate về `from` hoặc `ROUTES.boards`.
- Component:
  - `LoginCard` — logo, nút đăng nhập, Alert lỗi.
  - `RequireAuth` — đọc store, chưa có user → `<Navigate to=/login state={{ from }}>`; có → `<Outlet />`.
  - `AccountMenu` — avatar chữ viết tắt + menu "Đăng xuất" (`signOut` + `queryClient.clear()` + về `/login`).
- Shared: `src/components/app-logo.tsx` (SVG logo + chữ "Bảng ôn tập") dùng ở login và header.
- `UNAUTHORIZED`: `QueryCache`/`MutationCache` `onError` trong `lib/query-client.ts` gọi callback `onUnauthorized` do `app/providers.tsx` đăng ký (lib không import feature).
- Utils: `src/utils/initials.ts` — `getInitials('Hoài Bảo') === 'HB'`.

## Tasks
Hạ tầng chung (theme, routes, error-code, error-messages, MSW browser, AppHeader…) nằm ở T0 của `boards/plan.md` — làm trước.
- [x] A1 Type + store phiên: `features/auth/types.ts`, `features/auth/session.store.ts`; `utils/initials.ts` + test (AC-AUTH-06)
- [x] A2 api + hook: `features/auth/api/auth.api.ts` (`login`), `auth.queries.ts` (`useLogin`); mock `POST /auth/login` trong `src/mocks/handlers.ts`
- [x] A3 `LoginCard` + test MSW: bấm → gọi BE, loading khoá nút, lỗi hiện Alert (AC-AUTH-01, 02, 03)
- [x] A4 `RequireAuth` + `RedirectIfAuthed` + test với `createMemoryRouter` (AC-AUTH-04, 05)
- [x] A5 `AccountMenu` (avatar chữ viết tắt + Đăng xuất) + test (AC-AUTH-06)
- [x] A6 `pages/login-page.tsx`, route `/login`, layout route bảo vệ trong `app/router.tsx`; `onUnauthorized` ở `lib/query-client.ts` + `app/providers.tsx`; xoá `home-page` (AC-AUTH-01, 04)

## Vấn đề
- `POST /auth/login` và tên "Hoài Bảo" trên nút là giả định / hard code (`features/auth/constants.ts`) — khớp lại khi có handoff BE (cơ chế token, header `Authorization`).
