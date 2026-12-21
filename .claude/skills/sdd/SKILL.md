---
name: sdd
description: Quy trình làm tính năng UI theo spec — một lệnh duy nhất. Dùng khi người dùng muốn làm màn hình / tính năng mới, đổi hành vi tính năng đã có, sửa bug UI, hoặc duyệt / góp ý spec, tasks. Thay cho superpowers:brainstorming khi làm tính năng.
argument-hint: "<mô tả yêu cầu> | duyệt | <góp ý> | tiếp | status"
---

# /sdd (UI)

Yêu cầu: **$ARGUMENTS**

Spec lưu ở `docs/specs/<feature>/` (`feature` = slug tiếng Anh, vd `boards`). Code tuân thủ `docs/convention-code.md`.

## 1. Chọn việc

Đọc `status` trong frontmatter `spec.md` của feature liên quan (`ls docs/specs`), rồi:

| Tình huống | Làm |
|---|---|
| Rỗng / `status` | Liệt kê feature + status, không sửa gì |
| Đang chờ duyệt + người dùng duyệt ("duyệt", "ok", "chốt") | Qua gate, làm bước kế tiếp |
| Đang chờ duyệt + góp ý | Sửa file tương ứng, trình duyệt lại |
| `tiếp` | Làm tiếp bước dở |
| Yêu cầu mới | Bước A |
| Đổi hành vi feature đã `done` | Bước A, chế độ **đổi hành vi** |
| Bug (UI sai so với spec) | Viết test tái hiện → sửa → verify. Không đổi spec. Không có gate |
| Không rõ | Hỏi đúng 1 câu |

## 2. Các bước

```
A. spec + design  ──🚦 G1──►  B. tasks  ──🚦 G2──►  C. overview (chat)  ──🚦 G3──►  D. code hết  ──►  E. kiểm & báo
```

**🚦 Gate là của người.** Chỉ lời duyệt rõ ràng trong tin nhắn người dùng mới qua gate. Không tự duyệt.

### A. Spec + design → `spec.md`, `plan.md` (phần Design)
- Đọc `CLAUDE.md`, convention, spec các feature liên quan, code liên quan.
- **API của BE:** xác định endpoint, request, response, ErrorCode mà màn hình dùng. Nếu người dùng chỉ ra spec/code BE (`../../BE/Study_board/docs/specs/<feature>/`, `src/modules/<feature>/`) → đọc để khớp; không có → ghi giả định vào "Quyết định" và đánh dấu cần xác nhận với BE.
- Điểm nhỏ (bố cục, text, component MUI nào) → tự quyết, ghi vào "Quyết định". Điểm lớn (luồng màn hình, quyền, dữ liệu) → gom ≤ 5 câu hỏi một lần, có phương án đề xuất.
- **Đổi hành vi:** trước khi sửa, chép `spec.md` + `plan.md` hiện tại vào `history/v<N>-spec.md`, `history/v<N>-plan.md`; tăng `version`; ghi mục "Thay đổi so với v<N>" ở đầu spec. Không sửa file trong `history/`.
- `status: awaiting-spec` → **G1**: tóm tắt màn hình, luồng, API dùng tới, quyết định đã tự đưa ra.

### B. Tasks → `plan.md` (phần Tasks)
- Thứ tự: types/enums → api function → query hooks → Zod schema form → components (test trước, MSW) → page + route → hạ tầng chung còn thiếu (error-messages, routes, enums mirror BE…) xếp đầu.
- Mỗi task: việc, file, AC liên quan. Mọi AC phải nằm trong ít nhất 1 task.
- `status: awaiting-tasks` → **G2**.

### C. Overview — chỉ in ra chat
- File tạo / sửa, route mới, package mới, biến env mới, ảnh hưởng tới màn hình đang có.
- `status: awaiting-code` → **G3**.

### D. Code
- `status: implementing`. Đọc lại convention. Làm **hết** các task, mỗi task: test trước (Testing Library + MSW) → code → test xanh → tick `[x]` trong `plan.md`.
- Tên test bắt đầu bằng tag AC: `it('[AC-BRD-01] ...')`.
- Mọi component dữ liệu có đủ loading / error / empty.
- Spec thiếu / mâu thuẫn, hoặc API BE khác giả định → không tự đổi hành vi; ghi vào "Vấn đề" trong `plan.md`, làm tiếp task khác.
- **Không commit.** Code để ở working tree.

### E. Kiểm & báo
1. `npm run lint && npm run typecheck && npm test && npm run build`.
2. Mọi `AC-xxx` trong spec có test: `grep -rn "\[AC-" src`.
3. Rà file đã đổi theo convention: đúng tầng (component không gọi http), import 1 chiều, feature không import feature, enum `as const` thay chuỗi, style qua `sx`/theme, query key object, lỗi qua `ApiError`.
4. Lệch phía code → tự sửa, lặp lại (tối đa 3 vòng). Lệch phía spec → báo người dùng, không tự sửa spec.
5. Đạt → `status: done`. Báo: kết quả kiểm tra, file đã thay đổi, "Vấn đề" còn lại, việc cần kiểm tay trên trình duyệt (`npm run dev`).

## 3. Mẫu file

`docs/specs/<feature>/spec.md`
```md
---
status: awaiting-spec   # awaiting-spec | awaiting-tasks | awaiting-code | implementing | done
version: 1
---
# <Tên tính năng>

## Mục tiêu & phạm vi
Trong: … · Ngoài: …

## Role
`Role.Admin`: thấy / làm được … · `Role.User`: …

## Màn hình & luồng
- **SCR-01** <tên màn hình> — route `/…` — hiển thị gì, thao tác gì
- Luồng: SCR-01 → (bấm …) → SCR-02

## Yêu cầu
- **FR-01** …

## Acceptance criteria
- **AC-<MOD>-01** (FR-01) Given … When … Then … (thấy gì trên màn hình)
- **AC-<MOD>-02** (FR-01) lỗi BE `<ErrorCode>` → hiển thị …
- **AC-<MOD>-03** danh sách rỗng → hiển thị …

## Quyết định (Claude tự đưa ra)
- …

## Lịch sử
- v1 <ngày>: bản đầu
```

`docs/specs/<feature>/plan.md`
```md
# Plan — <Tên tính năng> (v<N>)

## Design
- Route: `/…` → `src/pages/<x>-page.tsx`
- Feature: `src/features/<feature>/`
- API dùng: `METHOD /path` · request · response type · ErrorCode cần xử lý
- Query key: `<feature>Keys` …
- Component: tên · nhiệm vụ · props
- Form: schema Zod · field · ràng buộc (khớp BE)
- State: URL (search params) / local / Zustand — cái gì ở đâu
- Enum / ErrorCode mirror từ BE: …

## Tasks
- [ ] T1 … (file · AC)

## Vấn đề
- …
```

ID không tái sử dụng. Bỏ một mục ở version sau → giữ dòng, ~~gạch ngang~~ + `(bỏ ở vN)`.
