# Chi tiết tin, yêu thích, liên hệ (Trường Vy)

## Phạm vi
- Trang chi tiết theo `id`: `#/tin/:id` (thông tin + lưu tin), `#/tin/:id/lien-he` (liên hệ), `#/tin/:id/tuong-tu` (tin tương tự).
- Xử lý: không tồn tại (404), đã xóa (410), chưa duyệt/ẩn (chỉ chủ tin thấy qua 200 + `status`), lỗi mạng.
- Yêu thích: `PUT/DELETE /api/listings/:id/favorite`, 401 khi chưa đăng nhập.
- Liên hệ: `tel:`/`sms:` khi có số công khai + biểu mẫu liên hệ gửi `POST /api/listings/:id/contact`.
- Tin tương tự: cùng danh mục, tin đã duyệt, tối đa 4.

## Luồng xem chi tiết
```mermaid
flowchart TD
  A[Mở #/tin/id] --> B{Tin tồn tại?}
  B -- Không --> N[404]
  B -- Đã xóa --> G[410]
  B -- Có --> C{Đã duyệt?}
  C -- Có --> D[Hiện chi tiết và tin tương tự]
  C -- Chưa --> E{Là chủ tin?}
  E -- Có --> D
  E -- Không --> N