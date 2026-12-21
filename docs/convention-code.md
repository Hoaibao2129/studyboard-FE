# Convention code — Study_board UI

> Hiện đã có: `app/` (providers, router, theme), `lib/http.ts` (`ApiError`), `lib/query-client.ts`, `test/` (setup + MSW). Các file khác nhắc tới ở đây (`lib/error-messages.ts`, `lib/routes.ts`, `enums/error-code.ts`, `enums/role.ts`…) **chưa có** — tạo khi feature đầu tiên cần.

Pattern: **feature-based** (theo [bulletproof-react](https://github.com/alan2207/bulletproof-react)) — code gom theo tính năng, khớp với `src/modules/<feature>` của BE.

---

## 1. Luồng dữ liệu

```
Page ──► Component ──► Query hook ──► api function ──► lib/http ──► BE
                          │                               │
                    TanStack Query cache            ApiError (code = ErrorCode BE)
```

| Tầng | Vị trí | ĐƯỢC | KHÔNG |
|---|---|---|---|
| Page | `src/pages/` | Lấy param route, ghép component của các feature, layout trang | Gọi API, logic nghiệp vụ |
| Component | `features/<f>/components/`, `src/components/` | Hiển thị, sự kiện, gọi hook, state cục bộ (`useState`) | Gọi `http`/`axios`/`fetch` |
| Query hook | `features/<f>/api/<f>.queries.ts` | `useQuery`, `useMutation`, query key, invalidate | JSX, gọi `axios` trực tiếp |
| api function | `features/<f>/api/<f>.api.ts` | URL, method, payload, type response | Hook, state |
| http client | `src/lib/http.ts` | baseURL, token, chuẩn hoá lỗi | Nghiệp vụ |

---

## 2. Cấu trúc thư mục

```
src/
  main.tsx
  app/                       # providers.tsx, router.tsx, theme.ts
  pages/
    boards-page.tsx
    board-detail-page.tsx
  features/
    boards/
      api/
        boards.api.ts
        boards.queries.ts
      components/
        board-list.tsx
        board-form.tsx
        board-list.test.tsx
      schemas/
        board-form.schema.ts
      types.ts               # type response, khớp BE
      enums.ts               # enum chỉ feature này dùng
  components/                # UI dùng chung (ConfirmDialog, PageHeader…)
  hooks/                     # hook dùng chung (useDebounce…)
  lib/                       # http.ts, query-client.ts
  enums/                     # enum dùng chung: Role, ErrorCode (mirror BE)
  utils/
  test/                      # setup.ts, msw/
```

**Đặt tên**
- File: `kebab-case` (`board-list.tsx`, `boards.api.ts`, `board-form.schema.ts`).
- Component: `PascalCase`, **named export** (`export function BoardList`) — không `export default`.
- Hook: `useXxx`. Page: `XxxPage`.
- Test cạnh file: `<file>.test.tsx`.
- Không tạo barrel `index.ts`.

---

## 3. Luật import

```
app ──► pages ──► features ──► components · hooks · lib · enums · utils
```

- **Feature không import feature khác.** Cần ghép → ghép ở `pages/`. Cần dùng chung → chuyển xuống `components/` hoặc `lib/`.
- Thư mục dùng chung **không** import `features/`, `pages/`, `app/`.
- Import tương đối, có đuôi file (`./board-list.tsx`).
- Import chỉ lấy type → `import type { … }` (bắt buộc do `verbatimModuleSyntax`).

---

## 4. Gọi API

### 4.1 Type & api function

```ts
// features/boards/types.ts
import type { BoardStatus } from './enums.ts'

export interface Board {
  _id: string
  title: string
  status: BoardStatus
  createdAt: string
}

export interface Paginated<T> {   // khớp PaginateResult của BE — nên đặt ở src/lib nếu dùng chung
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
```

```ts
// features/boards/api/boards.api.ts
import { http } from '../../../lib/http.ts'
import type { BoardFormValues } from '../schemas/board-form.schema.ts'
import type { Board, Paginated } from '../types.ts'

export async function getBoards(params: { page: number; limit: number }) {
  const { data } = await http.get<Paginated<Board>>('/boards', { params })
  return data
}

export async function createBoard(body: BoardFormValues) {
  const { data } = await http.post<Board>('/boards', body)
  return data
}
```

### 4.2 Query hook

```ts
// features/boards/api/boards.queries.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createBoard, getBoards } from './boards.api.ts'

export const boardKeys = {
  all: ['boards'] as const,
  list: (page: number, limit: number) => [...boardKeys.all, 'list', { page, limit }] as const,
  detail: (id: string) => [...boardKeys.all, 'detail', id] as const,
}

export function useBoards(page: number, limit = 20) {
  return useQuery({ queryKey: boardKeys.list(page, limit), queryFn: () => getBoards({ page, limit }) })
}

export function useCreateBoard() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createBoard,
    onSuccess: () => qc.invalidateQueries({ queryKey: boardKeys.all }),
  })
}
```

Quy tắc:
- Mỗi feature có **1 object query key** (`boardKeys`). Không viết key bằng mảng rời rạc ở component.
- Mutation xong → `invalidateQueries` theo key của feature.
- Data từ server **chỉ** nằm trong TanStack Query — không chép sang `useState` / Zustand.

---

## 5. Component

```tsx
// features/boards/components/board-list.tsx
import { Alert, CircularProgress, List, ListItem, ListItemText } from '@mui/material'
import { useBoards } from '../api/boards.queries.ts'
import { getErrorMessage } from '../../../lib/error-messages.ts'

export function BoardList({ page }: { page: number }) {
  const { data, isPending, error } = useBoards(page)

  if (isPending) return <CircularProgress />
  if (error) return <Alert severity="error">{getErrorMessage(error)}</Alert>

  return (
    <List>
      {data.items.map((b) => (
        <ListItem key={b._id}>
          <ListItemText primary={b.title} />
        </ListItem>
      ))}
    </List>
  )
}
```

- Luôn xử lý đủ 3 trạng thái: **loading · error · empty** (danh sách rỗng).
- Props khai bằng type/interface ngay trên component. Component > ~200 dòng → tách nhỏ.
- Không logic nghiệp vụ phức tạp trong JSX → tách thành hàm thuần trong `utils` của feature hoặc hook.

---

## 6. Form — React Hook Form + Zod

```ts
// features/boards/schemas/board-form.schema.ts
import { z } from 'zod'

export const BoardFormSchema = z.object({
  title: z.string().trim().min(1, 'Bắt buộc').max(100),
})
export type BoardFormValues = z.infer<typeof BoardFormSchema>
```

```tsx
const form = useForm<BoardFormValues>({
  resolver: zodResolver(BoardFormSchema),
  defaultValues: { title: '' },
})
const createBoard = useCreateBoard()

const onSubmit = form.handleSubmit((values) => createBoard.mutate(values))

<TextField
  {...form.register('title')}
  error={!!form.formState.errors.title}
  helperText={form.formState.errors.title?.message}
/>
```

- Schema Zod của form **giống ràng buộc ở BE** (đọc spec/DTO BE). UI validate để báo sớm; BE vẫn là nơi quyết định.
- Lỗi `VALIDATION_FAILED` từ BE có `details` theo field → gán vào form bằng `form.setError`.
- Input MUI phức tạp (Select, DatePicker) → dùng `Controller` của RHF.

---

## 7. State — đặt ở đâu

| Loại state | Dùng |
|---|---|
| Data từ BE | TanStack Query |
| State 1 component (mở dialog, tab) | `useState` |
| State trên URL (trang, filter, search) | `useSearchParams` của React Router — để share link & back được |
| Form | React Hook Form |
| Toàn app, không từ server (user đăng nhập, theme mode) | Zustand store ở `src/lib/` hoặc `features/<f>/` |

Chỉ tạo store Zustand khi 3 dòng đầu không đáp ứng được.

---

## 8. Enum — không hard code

`tsconfig.app.json` bật `erasableSyntaxOnly` → TS **không cho** dùng `enum`. Dùng object `as const` — cách dùng y như enum:

```ts
// src/enums/role.ts — mirror BE
export const Role = {
  Admin: 'admin',
  User: 'user',
} as const
export type Role = (typeof Role)[keyof typeof Role]

// dùng: Role.Admin  ·  kiểu: Role  ·  Zod: z.enum(Role)
```

- Giá trị **giống hệt BE** (role, status, ErrorCode). Đổi ở BE → đổi ở UI.
- Cấm so sánh / gán chuỗi trực tiếp (`'admin'`).
- Enum dùng ≥ 2 feature → `src/enums/`; riêng 1 feature → `features/<f>/enums.ts`.
- Label hiển thị cho enum → map riêng: `const BOARD_STATUS_LABEL: Record<BoardStatus, string> = { … }`.

---

## 9. Xử lý lỗi

BE trả lỗi dạng `{ statusCode, code, message, details }`. `src/lib/http.ts` chuyển mọi lỗi thành `ApiError { status, code, message, details }`.

- `src/enums/error-code.ts` mirror `ErrorCode` của BE.
- `src/lib/error-messages.ts`: `getErrorMessage(error)` → message hiển thị theo `code`; không có trong map → dùng `message` của BE; lỗi mạng → message chung.
- Component **không** tự đọc `error.response…` của axios — chỉ dùng `ApiError` / `getErrorMessage`.
- Lỗi theo `code` cần xử lý riêng (vd `UNAUTHORIZED` → về trang login) → xử lý tập trung (interceptor / `QueryClient` `onError`), không lặp ở từng component.

---

## 10. UI với MUI

- Style bằng **`sx`** hoặc **theme** (`src/app/theme.ts`). Không file `.css`, không inline `style={{}}`.
- Màu, spacing, font **lấy từ theme** (`color: 'primary.main'`, `p: 2`) — không hard code `#hex` / `px` rời rạc.
- Ưu tiên component MUI có sẵn trước khi tự viết.
- Component dùng lại ≥ 2 nơi → đưa vào `src/components/`.

---

## 11. Routing

- Khai báo toàn bộ route ở `src/app/router.tsx`, mỗi route trỏ tới 1 page trong `src/pages/`.
- Đường dẫn khai báo bằng hằng số (`src/lib/routes.ts`: `ROUTES.boardDetail(id)`), không viết chuỗi path rải rác.
- Route cần đăng nhập/role → bọc bằng component guard chung (làm khi có module auth).

---

## 12. Test — Vitest + Testing Library + MSW

| Cái gì | Cách |
|---|---|
| Component của feature | Render với providers (QueryClient mới mỗi test), **giả lập BE bằng MSW** (`server.use(http.get(...))`), tương tác bằng `user-event`, assert bằng role/text |
| Hàm thuần (utils, map) | Unit test thường |
| Query hook | Test qua component dùng nó — không test riêng trừ khi có logic phức tạp |

- Query theo thứ tự ưu tiên: `getByRole` > `getByLabelText` > `getByText`. Tránh `data-testid` trừ khi không còn cách.
- Không mock `axios` / hook — mock ở tầng mạng bằng MSW.
- MSW đang ở chế độ `onUnhandledFrame: 'error'`: request không có handler → test fail.
- **Tag truy vết:** test thực thi AC của spec bắt đầu bằng tag: `it('[AC-BRD-02] hiển thị lỗi khi tên trùng', …)`.
- Mỗi feature cần test cả: loading, lỗi từ BE, danh sách rỗng, submit form hợp lệ / không hợp lệ.

---

## 13. Checklist khi thêm 1 feature

1. `src/features/<feature>/`: `types.ts`, `enums.ts` (nếu có).
2. `api/<f>.api.ts` → `api/<f>.queries.ts` (query key object).
3. `schemas/` cho form.
4. `components/` — đủ loading / error / empty.
5. Page trong `src/pages/` + route trong `src/app/router.tsx`.
6. Enum / ErrorCode mới → mirror từ BE.
7. Test component với MSW, gắn tag AC.
8. `npm run lint && npm run typecheck && npm test && npm run build`.
