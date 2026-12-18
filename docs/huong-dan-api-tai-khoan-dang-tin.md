# Hướng dẫn tích hợp API Tài khoản, Đăng tin & Quản trị

Tài liệu này giúp **Túc** nối giao diện `AccountListingsPage.tsx` với Backend API do **Bảo Duy** xây dựng, đồng thời mô tả các endpoint kiểm duyệt của quản trị viên.

## 1. Tài khoản mẫu để test nhanh

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Người dùng 1 | `vana@danangmarket.local` | `12345678` |
| Người dùng 2 | `thib@danangmarket.local` | `12345678` |
| Quản trị viên | `admin@danangmarket.local` | `Admin123!` |

## 2. API Tài khoản (Túc)

### Đăng ký (`POST /api/auth/register`)
* **Body (hỗ trợ cả tiếng Việt lẫn tiếng Anh từ form):**
  ```json
  {
    "fullName": "Nguyễn Văn Túc",
    "email": "tuc@example.com",
    "phone": "0905123456",
    "password": "MatKhau123"
  }
  ```
* **Response `201`:** `{ "token": "<jwt>", "user": { "maNguoiDung": "...", "hoTen": "...", "email": "...", "soDienThoai": "...", "vaiTro": "nguoi_dung" } }`

### Đăng nhập (`POST /api/auth/login`)
* **Body:** `{ "email": "...", "password": "..." }` (hoặc `"matKhau"`).
* **Response `200`:** `{ "token": "<jwt>", "user": { ... } }`
* Lưu `token` vào `localStorage` và gửi kèm trong header ở các request cần đăng nhập:
  ```http
  Authorization: Bearer <token>
  ```

### Thông tin cá nhân (`GET /api/auth/me`, `PATCH /api/auth/me`)
* Cần header `Authorization: Bearer <token>`.
* `PATCH /api/auth/me` nhận `{ "hoTen": "...", "soDienThoai": "..." }` (hoặc `fullName`, `phone`).

### Đăng xuất (`POST /api/auth/logout`)
* Trả về `200`, frontend xóa `token` khỏi `localStorage`.

---

## 3. API Đăng tin & Tin của tôi (Túc)

* **Lấy danh mục:** `GET /api/categories` → `{ "items": [{ "maDanhMuc": 1, "tenDanhMuc": "Xe cộ", "duongDan": "xe-co" }, ...] }`
* **Tải ảnh lên (`<input type="file">`):** `POST /api/uploads` *(cần Bearer token)*
  * Đọc file bằng `FileReader.readAsDataURL(file)` rồi gửi JSON:
    ```json
    { "dataUrl": "data:image/png;base64,..." }
    ```
  * Response `201`: `{ "fileName": "...", "url": "/api/uploads/<fileName>" }` — lấy `url` này đưa vào mảng `images` khi gọi `POST /api/listings` (tối đa 5MB; hỗ trợ `jpg`, `png`, `webp`, `gif`).
* **Đăng tin mới:** `POST /api/listings` *(cần Bearer token)*
  ```json
  {
    "title": "iPhone 13 128GB còn mới",
    "price": 9500000,
    "category": "Đồ điện tử",
    "location": "Hải Châu, Đà Nẵng",
    "description": "Máy nguyên zin, pin tốt, giao dịch trực tiếp tại Đà Nẵng.",
    "images": []
  }
  ```
  * Trả về `201`, mặc định `status: "pending"` (chờ duyệt).
* **Xem tin của tôi:** `GET /api/listings/mine` *(cần Bearer token)*
  * Trả về `{ "items": [...] }` gồm tất cả tin của người đăng (`pending`, `approved`, `rejected`, `hidden`).
* **Sửa tin:** `PATCH /api/listings/:id` *(cần Bearer token, chỉ chủ tin mới sửa được — người khác trả `403`)*
* **Xóa tin:** `DELETE /api/listings/:id` *(cần Bearer token, chỉ chủ tin mới xóa được — người khác trả `403`)*

---

## 4. API Quản trị (Bảo Duy)

*(Yêu cầu tài khoản có `vaiTro: "quan_tri_vien"`, nếu không trả `403`)*

* `GET /api/admin/listings?status=pending` — xem danh sách tin cần duyệt.
* `PATCH /api/admin/listings/:id/status` — duyệt/từ chối/ẩn tin:
  ```json
  { "status": "approved" }
  ```
  hoặc từ chối (bắt buộc kèm lý do `>= 5` ký tự):
  ```json
  { "status": "rejected", "reason": "Ảnh sản phẩm không rõ ràng." }
  ```
  *(Hỗ trợ cả giá trị tiếng Việt: `da_duyet`, `tu_choi`, `da_an`)*
* `GET /api/admin/reports` & `PATCH /api/admin/reports/:id` — xem và xử lý báo cáo tin vi phạm.
