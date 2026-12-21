# CLAUDE.md — Study_board (UI)

Frontend SPA cho Study_board, gọi API của BE (`../../BE/Study_board`, NestJS). Hiện mới ở mức **source base**: chỉ có providers, router, http client, trang `HomePage` mẫu.

## Công nghệ

| Mảng | Công nghệ | Ghi chú |
|---|---|---|
| Build | Vite 8, TypeScript 7 | ESM, `verbatimModuleSyntax` → import type phải dùng `import type` |
| UI | React 19 + MUI 9 (Emotion) | Style qua theme + `sx`, không file CSS |
| Routing | React Router 8 | `src/app/router.tsx` |
| Server state | TanStack Query 5 | `src/lib/query-client.ts` |
| HTTP | axios | `src/lib/http.ts` — baseURL `VITE_API_URL`, chuẩn hoá lỗi BE thành `ApiError` |
| Form | React Hook Form + Zod 4 (`@hookform/resolvers/zod`) | |
| Client state | Zustand 5 | Chỉ dùng khi thật sự cần state toàn cục |
| Test | Vitest 5 + Testing Library + MSW 3 | `src/**/*.test.{ts,tsx}`, setup ở `src/test/` |
| Lint | oxlint | |

Các thư viện đều là bản rất mới — API có thể khác kiến thức cũ (vd MSW 3 dùng `onUnhandledFrame`, không phải `onUnhandledRequest`). Không chắc → đọc type trong `node_modules`.

## Cấu trúc

```
src/
  main.tsx              # entry: AppProviders + RouterProvider
  app/                  # providers.tsx, router.tsx, theme.ts
  pages/                # 1 file / route, chỉ ghép component của feature
  features/<feature>/   # api/, components/, schemas/, types.ts, enums.ts
  components/           # UI dùng chung, không biết nghiệp vụ
  hooks/  lib/  enums/  utils/
  test/                 # setup.ts, msw/ (server, handlers)
```

## Luồng & tổ chức code

**Trước khi viết code cho feature, đọc [`docs/convention-code.md`](docs/convention-code.md).**

```
Page → Component (MUI) → Query hook (TanStack Query) → api function → lib/http → BE
```

- **Page**: lấy param route, ghép component. Không gọi API.
- **Component**: hiển thị + sự kiện, dùng hook. Không gọi `axios` trực tiếp.
- **Query hook**: `useQuery` / `useMutation`, query key, invalidate.
- **api function**: URL, method, payload, type response.
- **Import 1 chiều**: `app → pages → features → (components, hooks, lib, enums, utils)`. Feature không import feature khác.
- **Enum**, không hard code chuỗi nghiệp vụ. Lỗi BE xử lý theo `ApiError.code` (= `ErrorCode` của BE).

## Quy trình làm tính năng — `/sdd`

Làm màn hình / tính năng mới, đổi hành vi, sửa bug → dùng `/sdd <mô tả>` (`.claude/skills/sdd/SKILL.md`):

```
spec + design → 🚦 duyệt → tasks → 🚦 duyệt → overview → 🚦 duyệt → code hết → kiểm & báo
```

- Spec UI lưu ở `docs/specs/<feature>/` (riêng với spec BE).
- **Không dùng `superpowers:brainstorming` / `writing-plans`** khi làm tính năng — `/sdd` thay thế.
- Claude **không commit**.

## Lệnh

```bash
npm run dev         # chạy dev (Vite)
npm run build       # tsc -b + vite build
npm run typecheck
npm test            # vitest run
npm run test:watch
npm run lint
```

## Env

`.env` (không commit) / `.env.example`: `VITE_API_URL` — URL của BE. Biến mới phải có tiền tố `VITE_` và thêm vào cả 2 file.
