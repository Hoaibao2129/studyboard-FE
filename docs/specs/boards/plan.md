# Plan — Board ôn tập (v1)

## Design

### Route (`src/lib/routes.ts` → `ROUTES`)
| Route | Page | Ghi chú |
|---|---|---|
| `/boards` | `boards-page.tsx` | `?q=` |
| `/boards/new` | `board-form-page.tsx` | tạo |
| `/boards/:boardId/edit` | `board-form-page.tsx` | sửa |
| `/boards/:boardId` | `board-detail-page.tsx` | `?q=&label=&priority=1`; có `<Outlet />` cho dialog |
| `/boards/:boardId/cards/new` | `card-form-page.tsx` (con của detail) | `?status=` |
| `/boards/:boardId/cards/:cardId` | `card-detail-page.tsx` (con của detail) | |
| `/boards/:boardId/cards/:cardId/edit` | `card-form-page.tsx` (con của detail) | |
| `/` | redirect `/boards` | |

### API (giả định — cần xác nhận BE; mock ở `src/mocks/`)
| Method · path | Request | Response | Lỗi xử lý |
|---|---|---|---|
| `GET /boards` | `?q` | `BoardSummary[]` | chung |
| `POST /boards` | `CreateBoardBody` | `Board` | `VALIDATION_FAILED` → `setError` |
| `GET /boards/:id` | | `Board` | `NOT_FOUND` |
| `PATCH /boards/:id` | `UpdateBoardBody` | `Board` | `VALIDATION_FAILED` |
| `GET /boards/:id/cards` | `?q&label&priority` | `Card[]` | chung |
| `POST /boards/:id/cards` | `CardBody` | `Card` | `VALIDATION_FAILED` |
| `GET /cards/:id` | | `Card` | `NOT_FOUND` |
| `PATCH /cards/:id` | `Partial<CardBody & { note; confidence }>` | `Card` | chung |
| `PATCH /cards/:id/checklist/:itemId` | `{ done }` | `Card` | chung (rollback optimistic) |
| `DELETE /cards/:id` | | `204` | chung |
| `GET /activities` | `?limit=10` | `Activity[]` | chung |

### Type (`features/boards/types.ts`)
- `Label { _id; name; color: LabelColor }`
- `BoardSummary { _id; title; color: BoardColor; cardCount; masteredPercent }`
- `Board { _id; title; description; color; labels: Label[]; progress: { done; total }; createdAt; updatedAt }`
- `ChecklistItem { _id; text; done }`
- `Card { _id; boardId; title; labelId: string | null; status: CardStatus; priority: boolean; confidence: Confidence | null; checklist: ChecklistItem[]; note: string; updatedAt }`
- `Activity { _id; action: ActivityAction; cardTitle; boardId; boardTitle; detail: { count?; status? }; createdAt }`
- `CreateBoardBody { title; description; color; labels: { _id?; name; color }[]; template }` · `UpdateBoardBody` = bỏ `template`
- `CardBody { title; labelId; status; priority; checklist: string[] }`

### Enum (`features/boards/enums.ts`, `as const` + map label/màu)
- `CardStatus` todo · learning · review · mastered — `CARD_STATUS_LABEL`, `CARD_STATUS_ORDER`
- `BoardColor` blue · green · orange · red · pink · gray — `BOARD_COLOR_HEX`, `BOARD_COLOR_LABEL`
- `LabelColor` red · green · blue · yellow · teal · pink · gray — `LABEL_COLOR_STYLE` (bg + chữ)
- `BoardTemplate` empty · backend_roadmap
- `Confidence` 1–5 — `CONFIDENCE_LABEL`
- `ActivityAction` checklist_ticked · card_moved · card_created — câu hiển thị ở `utils/activity-text.tsx`
- `src/enums/error-code.ts` (dùng chung, mirror BE — giả định): `VALIDATION_FAILED`, `NOT_FOUND`, `UNAUTHORIZED`, `NETWORK_ERROR`, `INTERNAL_ERROR`

### Query key (`boards.queries.ts`)
```
boardKeys = { all: ['boards'], list(q), detail(id), cards(id, filter), activities() }
cardKeys  = { all: ['cards'], detail(id) }
```
Mutation thẻ → invalidate `cardKeys.detail(id)` + `boardKeys.cards(boardId)` + `boardKeys.detail(boardId)` (tiến độ) + `boardKeys.activities()`.

### Component (`features/boards/components/`)
| Component | Nhiệm vụ |
|---|---|
| `board-grid.tsx` | SCR-02 lưới board + ô tạo; loading / error / empty |
| `board-tile.tsx` | 1 thẻ board màu |
| `recent-activity.tsx` | danh sách hoạt động; loading / error / empty |
| `board-form.tsx` | form tạo/sửa (props `mode`, `board?`), xem trước bên phải |
| `label-fields.tsx` | `useFieldArray` nhãn + menu màu |
| `board-preview.tsx` | khung xem trước |
| `board-toolbar.tsx` | tên, tiến độ, tìm thẻ, lọc, sửa board |
| `card-filter-button.tsx` | popover lọc |
| `kanban-board.tsx` | 4 cột; loading / error / empty theo cột |
| `kanban-column.tsx` / `card-tile.tsx` | cột và thẻ |
| `card-detail-dialog.tsx` | SCR-05 (dùng `checklist-section`, `card-note`, `card-actions`) |
| `checklist-section.tsx` · `card-note.tsx` · `card-actions.tsx` | phần con SCR-05 |
| `card-form-dialog.tsx` | SCR-06 tạo/sửa |

Dùng chung (`src/components/`): `app-logo.tsx`, `app-header.tsx` (thanh trên, nhận `left`/`right`/`variant` sáng|tối), `confirm-dialog.tsx`, `search-field.tsx` (ô tìm debounce, ghi URL).
Hook chung: `src/hooks/use-debounced-value.ts`.
Page ghép `AccountMenu` (auth) vào `AppHeader` — feature không import feature.

### Form (Zod, `features/boards/schemas/`)
- `board-form.schema.ts`: `title` trim 1–100 · `description` ≤ 300 · `color` `z.enum(BoardColor)` · `labels` ≤ 10 × `{ _id?, name trim 1–30, color }` · `template` `z.enum(BoardTemplate)`.
- `card-form.schema.ts`: `title` trim 1–200 · `labelId` string | '' · `status` `z.enum(CardStatus)` · `priority` boolean · `checklistText` string → khi gửi tách dòng, bỏ dòng rỗng, ≤ 30 mục.
- `VALIDATION_FAILED.details` (`{ field, message }[]` — giả định) → `form.setError`. Helper `lib/form-errors.ts`.

### State
- URL: `q` (board, thẻ), `label`, `priority`, `status` (cột mặc định khi thêm thẻ).
- Local: mở popover/menu/confirm, trạng thái lưu ghi chú.
- Zustand: chỉ phiên đăng nhập (spec auth).

### Mock (`src/mocks/`, chỉ khi `import.meta.env.DEV && VITE_API_MOCK === 'true'`)
- `db.ts` dữ liệu theo design (3 board, 11 thẻ board Backend, 3 hoạt động), giữ trong bộ nhớ (reload = về mặc định).
- `handlers.ts` hiện thực các endpoint trên. `browser.ts` bật qua `virtual:msw`. `vite.config.ts` thêm plugin `msw()`.
- Test dùng `server.use(...)` riêng từng test (không phụ thuộc db mock) — đúng convention.

### Theme (`app/theme.ts`)
primary `#0c66e4`, text `#172b4d` / `#44546f`, divider `#dfe1e6`, background `#fff` / `#f4f5f7`, surface xám `#f1f2f4`, success `#1f845a`, error `#c9372c`; font hệ thống; `shape.borderRadius` 4; Button `textTransform: none`.

## Tasks
**T0 — hạ tầng chung (làm đầu tiên, dùng cho cả auth)**
- [x] T0.1 Theme theo design: `app/theme.ts`
- [x] T0.2 `lib/routes.ts` (`ROUTES`), `enums/error-code.ts`, `lib/error-messages.ts` (`getErrorMessage`) + test, `lib/form-errors.ts` (`applyApiFieldErrors`) + test
- [x] T0.3 MSW trình duyệt: `vite.config.ts` plugin `msw()`, `src/vite-env.d.ts` reference `msw/vite/client`, `src/mocks/{db,handlers,browser}.ts`, `main.tsx` bật khi `DEV && VITE_API_MOCK`, thêm `VITE_API_MOCK` vào `.env.example` (+ `.env` nếu có)
- [x] T0.4 Component chung: `components/app-logo.tsx`, `app-header.tsx`, `confirm-dialog.tsx`, `search-field.tsx` (+ test search debounce ghi URL); `hooks/use-debounced-value.ts`
- [x] T0.5 `src/test/render.tsx` — helper render với QueryClient mới + ThemeProvider + `createMemoryRouter`

**Feature boards**
- [x] T1 `features/boards/enums.ts`, `types.ts`; `utils/activity-text.tsx`, `utils/format-time.ts` + test (AC-BRD-05)
- [x] T2 `api/boards.api.ts` (boards, cards, activities) — mọi endpoint trong Design
- [x] T3 `api/boards.queries.ts` — `boardKeys`, `cardKeys`, hooks query/mutation, optimistic checklist
- [x] T4 `schemas/board-form.schema.ts`, `schemas/card-form.schema.ts` (+ hàm chuyển form → body) + test
- [x] T5 Mock dữ liệu + handlers boards/cards/activities trong `src/mocks/` (lọc `q/label/priority`, tính tiến độ, tạo/sửa/xoá)
- [x] T6 `board-tile`, `board-grid` + test (AC-BRD-01, 02, 03, 04)
- [x] T7 `recent-activity` + test (AC-BRD-05)
- [x] T8 `board-preview`, `label-fields`, `board-form` + test (AC-BRD-06, 07, 08, 09, 10)
- [x] T9 `card-tile`, `kanban-column`, `kanban-board`, `board-toolbar`, `card-filter-button` + test (AC-BRD-11, 12, 13)
- [x] T10 `checklist-section`, `card-note`, `card-actions`, `card-detail-dialog` + test (AC-CARD-01, 02, 03, 04, 05, 06, 10)
- [x] T11 `card-form-dialog` + test (AC-CARD-07, 08, 09)
- [x] T12 Page + route: `boards-page`, `board-form-page`, `board-detail-page` (Outlet), `card-detail-page`, `card-form-page`; route trong `app/router.tsx`; `/` → `/boards`
- [x] T13 Kiểm: lint, typecheck, test, build; grep AC; rà convention

## Vấn đề
- **Toàn bộ API là giả định** (endpoint, field, `ErrorCode`, `details` của `VALIDATION_FAILED`). Khi có file handoff của BE → `/sdd` đổi hành vi để khớp `types.ts`, `boards.api.ts`, `enums/error-code.ts`, `lib/form-errors.ts`, rồi tắt `VITE_API_MOCK`.
- `src/mocks/` import enum/type từ `features/boards` — ngoại lệ có chủ đích với luật "thư mục dùng chung không import features" (chỉ là hạ tầng dev, không vào bản build).
- Số liệu mock tính từ dữ liệu thật trong mock (board Backend có 11 thẻ thay vì "33 thẻ" như design) để thêm/xoá/tick thẻ cập nhật đúng.
- Bundle ~840 kB (cảnh báo > 500 kB của Vite, chủ yếu do MUI) — cân nhắc lazy route khi app lớn hơn.
- Thêm `src/pages/not-found-page.tsx` cho route lạ (spec không nêu, tránh màn lỗi mặc định của React Router).
