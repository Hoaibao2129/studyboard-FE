---
status: done            # awaiting-spec | awaiting-tasks | awaiting-code | implementing | done
version: 1
---
# Board ôn tập (boards)

Design: canvas "Bảng ôn tập – thiết kế màn hình", artboard 2–6.

## Mục tiêu & phạm vi
Trong: danh sách board + hoạt động gần đây, tạo / sửa board, board dạng kanban 4 cột, chi tiết thẻ (checklist, ghi chú tự lưu, chuyển cột, mức tự tin, xoá), thêm / sửa thẻ, tìm & lọc thẻ.
Ngoài: kéo-thả thẻ, thêm/đổi tên/xoá cột, xoá board, chia sẻ board, upload file, realtime.

## Role
Chưa phân role. User chỉ thấy board của chính mình (BE lọc theo phiên).

## Màn hình & luồng
- **SCR-02** Danh sách board — `/boards` — header (logo, "Tạo mới", ô tìm board, avatar); "Board của bạn": lưới 4 cột thẻ board (màu nền, tên, "N thẻ · X% đã nắm") + ô "Tạo board mới"; "Hoạt động gần đây": danh sách hoạt động (nội dung, board · thời gian).
- **SCR-03** Tạo board — `/boards/new` · Sửa board — `/boards/:boardId/edit` — breadcrumb "← Board của bạn / Tạo board mới"; form: Tên board*, Mô tả, Màu nền (6 ô màu), Nhãn (dòng màu + tên + xoá, "+ Thêm nhãn"), Bắt đầu từ (Board trống / Sao chép lộ trình Backend — chỉ khi tạo); "Tạo board"/"Lưu", "Hủy"; cột phải "Xem trước" board thu nhỏ đổi theo tên + màu.
- **SCR-04** Chi tiết board — `/boards/:boardId` — nền theo màu board; header ("← Board của bạn", avatar); thanh board: tên, "X% · a/b mục đã nắm", ô "Tìm thẻ", "Lọc", "Sửa board"; 4 cột cố định (Cần ôn · Đang ôn · Cần ôn lại · Đã nắm chắc), mỗi cột có số thẻ, các thẻ (nhãn, tiêu đề, "Ưu tiên", checklist d/n — xanh khi xong hết, icon "Ghi chú" nếu có), "+ Thêm thẻ"; cuộn ngang khi hẹp.
- **SCR-05** Chi tiết thẻ — `/boards/:boardId/cards/:cardId` — Dialog đè lên SCR-04: "← Quay lại board", "×"; tiêu đề, "trong danh sách <cột> · cập nhật <thời gian>"; Nhãn · Ưu tiên · Mức tự tin; Checklist (thanh %, tick từng mục); Ghi chú (tự lưu khi ngừng gõ); cột phải "Chuyển đến" 4 cột (cột hiện tại tô xanh), "Thao tác": Sửa thẻ · Đặt mức tự tin · Xóa thẻ.
- **SCR-06** Thêm thẻ — `/boards/:boardId/cards/new?status=<cột>` · Sửa thẻ — `/boards/:boardId/cards/:cardId/edit` — Dialog đè lên SCR-04: Tiêu đề*, Nhãn (select nhãn của board), Danh sách (select cột), "Đánh dấu ưu tiên", Checklist (textarea, mỗi dòng 1 mục); "Hủy", "Thêm thẻ"/"Lưu".
- Luồng: SCR-02 → (bấm board) → SCR-04 → (bấm thẻ) → SCR-05 → (Sửa thẻ) → SCR-06 sửa. SCR-04 → (+ Thêm thẻ ở cột X) → SCR-06 với cột X chọn sẵn. SCR-02 → (Tạo mới / Tạo board mới) → SCR-03 → (Tạo board) → SCR-04 của board mới. SCR-04 → (Sửa board) → SCR-03 sửa → (Lưu) → SCR-04.

## Yêu cầu
- **FR-01** SCR-02 hiển thị board của user, có tìm theo tên (ô tìm ở header, giữ trên URL `?q=`).
- **FR-02** SCR-02 hiển thị tối đa 10 hoạt động gần đây, thời gian dạng "14:05" (hôm nay), "Hôm qua", hoặc "dd/MM".
- **FR-03** Tạo board với tên (bắt buộc, ≤ 100 ký tự), mô tả (≤ 300), màu nền (mặc định Xanh dương), nhãn (0–10, tên 1–30 ký tự), mẫu bắt đầu. Xem trước cập nhật theo tên + màu khi gõ.
- **FR-04** Sửa board: form điền sẵn dữ liệu board, không có mục "Bắt đầu từ".
- **FR-05** SCR-04 hiển thị 4 cột cố định với thẻ của board, tiến độ board = số mục checklist đã tick / tổng.
- **FR-06** Tìm thẻ theo tiêu đề (`?q=`) và lọc theo nhãn, ưu tiên (`?label=`, `?priority=1`) — trên URL.
- **FR-07** Chi tiết thẻ: tick/bỏ tick mục checklist cập nhật ngay (% và thanh tiến độ).
- **FR-08** Ghi chú tự lưu sau 800 ms ngừng gõ, hiện trạng thái "Đang lưu…" / "Đã lưu" / "Tự lưu khi ngừng gõ".
- **FR-09** Chuyển thẻ sang cột khác từ "Chuyển đến".
- **FR-10** Đặt mức tự tin 1–5 (1 Chưa biết · 2 Mơ hồ · 3 Tạm ổn · 4 Khá chắc · 5 Rất chắc).
- **FR-11** Xoá thẻ có hộp xác nhận; xoá xong đóng dialog, thẻ biến khỏi board.
- **FR-12** Thêm / sửa thẻ: tiêu đề bắt buộc (≤ 200), checklist mỗi dòng không rỗng là 1 mục (≤ 30 mục). Sửa thẻ: mục giữ nguyên chữ thì giữ trạng thái tick.
- **FR-13** Đóng dialog (×, "Quay lại board", Esc, bấm nền) → về SCR-04, giữ filter trên URL.

## Acceptance criteria
- **AC-BRD-01** (FR-01) Given có 3 board, Then thấy 3 thẻ board với tên, "33 thẻ · 12% đã nắm" và ô "Tạo board mới".
- **AC-BRD-02** (FR-01) Gõ "system" ở ô tìm → chỉ còn board "System Design".
- **AC-BRD-03** (FR-01) Chưa có board → thấy thông báo rỗng và nút "Tạo board mới".
- **AC-BRD-04** (FR-01, FR-02) Đang tải → skeleton; BE lỗi → Alert lỗi.
- **AC-BRD-05** (FR-02) Thấy hoạt động "Thêm thẻ Rate limiting" kèm "System Design · Hôm qua"; không có hoạt động → "Chưa có hoạt động nào".
- **AC-BRD-06** (FR-03) Submit với tên trống → báo "Bắt buộc" dưới ô tên, không gọi BE.
- **AC-BRD-07** (FR-03) Nhập tên, chọn màu, thêm nhãn, bấm "Tạo board" → chuyển tới SCR-04 của board mới.
- **AC-BRD-08** (FR-03) Gõ tên / chọn màu → khung "Xem trước" đổi tên và màu theo.
- **AC-BRD-09** (FR-03) BE trả `VALIDATION_FAILED` có `details` theo field → lỗi hiện dưới đúng ô.
- **AC-BRD-10** (FR-04) Mở `/boards/:id/edit` → form có sẵn tên, màu, nhãn; bấm "Lưu" → về SCR-04 với tên mới.
- **AC-BRD-11** (FR-05) SCR-04 hiện tên board, "12% · 19/160 mục đã nắm", 4 cột với số thẻ đúng, thẻ có nhãn, "Ưu tiên", "3/5".
- **AC-BRD-12** (FR-05) Board không tồn tại (`NOT_FOUND`) → thông báo "Không tìm thấy board" + link về danh sách.
- **AC-BRD-13** (FR-06) Gõ "kafka" ở "Tìm thẻ" → chỉ còn thẻ Kafka; lọc nhãn "MongoDB" → chỉ còn thẻ nhãn MongoDB.
- **AC-CARD-01** (FR-07) Mở thẻ "Event loop & bất đồng bộ" → thấy 5 mục, 60%; tick 1 mục → 80%.
- **AC-CARD-02** (FR-08) Gõ vào Ghi chú, sau 800 ms gọi BE lưu, hiện "Đã lưu".
- **AC-CARD-03** (FR-09) Bấm "Cần ôn lại" ở "Chuyển đến" → nút đó thành đang chọn, dòng "trong danh sách Cần ôn lại".
- **AC-CARD-04** (FR-10) Đặt mức tự tin 5 → hiện "5/5 · Rất chắc".
- **AC-CARD-05** (FR-11) Bấm "Xóa thẻ" → xác nhận → dialog đóng, thẻ không còn trên board.
- **AC-CARD-06** (FR-05) Thẻ không tồn tại → dialog hiện "Không tìm thấy thẻ".
- **AC-CARD-07** (FR-12) Thêm thẻ tiêu đề trống → báo "Bắt buộc".
- **AC-CARD-08** (FR-12) Bấm "+ Thêm thẻ" ở cột "Đang ôn" → cột chọn sẵn "Đang ôn"; nhập tiêu đề + 2 dòng checklist → "Thêm thẻ" → dialog đóng, thẻ mới ở cột "Đang ôn" với "0/2".
- **AC-CARD-09** (FR-12) Sửa thẻ → form điền sẵn tiêu đề, nhãn, cột, ưu tiên, checklist; "Lưu" → về chi tiết thẻ với dữ liệu mới.
- **AC-CARD-10** (FR-13) Bấm "×" → về SCR-04.

## Quyết định (Claude tự đưa ra)
- **Chưa có API BE** (BE mới có controller mẫu). Endpoint dưới đây là **giả định — cần xác nhận với BE**. Dữ liệu hard code chạy qua **MSW trong trình duyệt** (`msw/vite`), bật bằng `VITE_API_MOCK=true`: code UI gọi API thật qua `lib/http`, khi BE xong chỉ tắt cờ. Khi BE xong, người dùng sẽ đưa **file handoff API** → làm 1 vòng `/sdd` (đổi hành vi) để khớp endpoint / field / ErrorCode thật.
- 4 cột cố định = enum `CardStatus` (`todo` · `learning` · `review` · `mastered`), không phải dữ liệu do user tạo.
- "Ưu tiên" trên thẻ là boolean `priority`; ở chi tiết thẻ hiển thị "Cao" / "Thường".
- "% đã nắm" của board = mục checklist đã tick / tổng mục (khớp "12% · 19/160 mục").
- Màu board và màu nhãn là enum (`BoardColor`, `LabelColor`) với bảng mã màu ở UI; BE chỉ lưu key.
- Đổi màu nhãn: bấm ô màu → menu chọn 1 trong các màu nhãn.
- Mẫu "Sao chép lộ trình Backend (33 thẻ)" = `BoardTemplate.BackendRoadmap`; mock tạo board có sẵn vài thẻ mẫu.
- Thẻ / thêm thẻ là **route con hiển thị Dialog** đè lên board (link chia sẻ được, back trình duyệt đóng dialog).
- "Lọc" mở popover: chọn nhãn (1) + "Chỉ thẻ ưu tiên".
- Không kéo-thả; chuyển cột qua "Chuyển đến".
- Bảng màu & chữ từ design đưa vào `theme.ts` (primary `#0c66e4`, chữ `#172b4d`, …).
- Optimistic update cho tick checklist; các thao tác khác chờ BE rồi invalidate.

## Lịch sử
- v1 2026-12-21: bản đầu
