---
status: done            # awaiting-spec | awaiting-tasks | awaiting-code | implementing | done
version: 1
---
# Đăng nhập (auth)

Design: canvas "Bảng ôn tập – thiết kế màn hình", artboard **1. Đăng nhập**.

## Mục tiêu & phạm vi
Trong: màn hình đăng nhập 1 nút (không mật khẩu), lưu phiên trên trình duyệt, chặn route khi chưa đăng nhập, nút tài khoản (avatar) có "Đăng xuất".
Ngoài: đăng ký, mật khẩu, OAuth thật, phân quyền theo role (chưa có role).

## Role
Chưa phân role. Mọi người dùng đã đăng nhập thấy và làm được như nhau.

## Màn hình & luồng
- **SCR-01** Đăng nhập — route `/login` — logo "Bảng ôn tập", thẻ "Đăng nhập để tiếp tục", nút "Tiếp tục với tên <tên>", dòng giải thích không cần mật khẩu, slogan dưới cùng.
- Luồng: SCR-01 → (bấm nút) → `/boards` (SCR-02 của spec `boards`), hoặc về đúng trang đã bị chặn trước đó.
- Vào bất kỳ route nào khi chưa đăng nhập → chuyển về `/login`.
- Avatar (chữ viết tắt tên) ở header các trang → menu "Đăng xuất" → về `/login`.

## Yêu cầu
- **FR-01** Bấm nút đăng nhập gọi BE, lưu user trả về làm phiên (giữ khi reload trang).
- **FR-02** Route cần đăng nhập được bọc guard; chưa có phiên → `/login`, giữ trang đích để quay lại.
- **FR-03** Đã có phiên mà vào `/login` → chuyển thẳng `/boards`.
- **FR-04** Đăng xuất xoá phiên và cache dữ liệu, về `/login`.
- **FR-05** Avatar hiển thị chữ viết tắt từ tên user (vd "Hoài Bảo" → "HB").

## Acceptance criteria
- **AC-AUTH-01** (FR-01) Given chưa đăng nhập, When bấm "Tiếp tục với tên Hoài Bảo", Then chuyển tới `/boards`.
- **AC-AUTH-02** (FR-01) Khi đang gửi, nút bị khoá và hiện loading.
- **AC-AUTH-03** (FR-01) BE lỗi → hiện Alert lỗi trên thẻ đăng nhập, vẫn ở `/login`.
- **AC-AUTH-04** (FR-02) Given chưa đăng nhập, When mở `/boards`, Then thấy màn hình đăng nhập; đăng nhập xong quay lại `/boards`.
- **AC-AUTH-05** (FR-03) Given đã đăng nhập, When mở `/login`, Then về `/boards`.
- **AC-AUTH-06** (FR-04, FR-05) Avatar hiện "HB"; bấm → "Đăng xuất" → về `/login`.

## Quyết định (Claude tự đưa ra)
- **Chưa có API BE** → giả định `POST /auth/login` (body rỗng) → `{ user: { _id, name } }`, dữ liệu hard code qua MSW (xem `boards/spec.md` › Quyết định). ⚠️ Cần xác nhận với BE (cơ chế token, có cần header `Authorization` không) — sẽ khớp theo file handoff API người dùng đưa khi BE xong.
- Tên trên nút lấy từ hằng số cấu hình mock (`Hoài Bảo`) — chưa có nguồn tên trước khi đăng nhập. Khi có BE thật sẽ đổi theo cơ chế đăng nhập thực tế.
- Phiên lưu ở Zustand store `persist` (localStorage) — là state toàn app không đến từ query.
- Lỗi `UNAUTHORIZED` từ BE → xoá phiên, về `/login` (xử lý tập trung ở `QueryClient`/interceptor).

## Lịch sử
- v1 2026-12-21: bản đầu
