# Design System Master — DaNang Market

> **Global Source of Truth** cho toàn bộ giao diện website **DaNang Market** (kênh rao vặt mua bán trực tuyến khu vực Đà Nẵng).  
> Được xây dựng theo hướng **Minimalism & Swiss Style** (tối giản, ưu tiên nội dung, phân cấp rõ ràng, độ tương phản cao) dựa trên **tech stack thực tế của dự án**.

---

## 1. Tech Stack & Quy ước kỹ thuật hiện tại
- **Framework:** React 19 + TypeScript + Vite (`apps/web`).
- **Styling:** **Vanilla CSS + CSS Custom Properties** (`src/index.css`, `src/components/shared.css` và CSS riêng theo từng feature).  
  *(Không cài thêm Tailwind CSS, Bootstrap hay MUI để giữ đồng bộ và nhẹ bundle.)*
- **Điều hướng:** Hash routing (`#home`, `#browse`, `#listing/:id`, `#account`, `#admin`).
- **Component dùng chung bắt buộc tái sử dụng:** `SiteHeader`, `SiteFooter`, `Button`, `Input`, `FilterBar`, `ListingCard`, `Notification`, `BrandLogo`.

---

## 2. Định hướng thẩm mỹ (Minimalism × Địa phương Đà Nẵng)
- **Tối giản có chủ đích:** Giảm tối đa chi tiết trang trí thừa, ưu tiên ảnh sản phẩm, tiêu đề, **giá tiền VNĐ**, và **quận/huyện Đà Nẵng** để người mua quét mắt nhanh (giống tinh thần Chợ Tốt nhưng thoáng và sạch hơn).
- **Chủ đề Đà Nẵng – Xanh lá trầm (Local Eco & Tin cậy):** Giữ sắc xanh rừng trầm `#176b4a` làm màu nhận diện chính trên nền xám-ngà nhẹ `#f6f7f4` và bề mặt thẻ trắng `#ffffff`.
- **Chiều sâu nhẹ:** Ưu tiên viền mảnh `1px solid var(--color-border)` thay vì đổ bóng nặng; chỉ dùng `--shadow-card` rất nhẹ khi hover hoặc cho card nổi bật.

---

## 3. Bảng màu chuẩn (Color Tokens)

### 3.1. Màu thương hiệu & Trung tính (đồng bộ với `apps/web/src/index.css`)
| Token CSS | Giá trị | Vai trò |
|---|---|---|
| `--color-green` | `#176b4a` | Màu chính (Primary CTA, liên kết nhấn, trạng thái active) |
| `--color-green-dark` | `#0e4a34` | Hover của nút chính, text nhấn trên nền nhạt |
| `--color-lime` | `#d7ed9f` | Nhấn nhẹ, highlight vùng chọn (`::selection`), nền phụ |
| `--color-green-tint` | `#edf7ef` | Nền hover cho nút `outline` / `quiet`, badge nhẹ |
| `--color-bg` | `#f6f7f4` | Màu nền toàn trang (`body` / `page-shell`) |
| `--color-surface` | `#ffffff` | Nền card, form, header, modal |
| `--color-ink` | `#17231e` | Chữ chính (độ tương phản > 12:1 trên nền trắng) |
| `--color-muted` | `#65736b` | Chữ phụ (địa điểm, thời gian đăng, ghi chú) |
| `--color-border` | `#e2e8e1` | Viền card, input, đường kẻ phân cách |
| `--color-focus` | `#90c866` | Viền `focus-visible` (`3px solid #90c866`, offset `3px`) |

### 3.2. Màu trạng thái nghiệp vụ (Kiểm duyệt & Thông báo)
| Trạng thái | Nền | Chữ | Dùng cho |
|---|---|---|---|
| `approved` / `da_duyet` / Thành công | `#dcfce7` | `#166534` | Tin đã duyệt, thông báo thành công |
| `pending` / `cho_duyet` / Chờ xử lý | `#fef3c7` | `#92400e` | Tin chờ duyệt, báo cáo chờ xử lý |
| `rejected` / `tu_choi` / Lỗi | `#fee2e2` | `#991b1b` | Tin bị từ chối, lỗi form, cảnh báo xóa |
| `hidden` / `da_an` / Trung tính | `#e7e5e4` | `#44403c` | Tin đã ẩn, trạng thái phụ |

---

## 4. Typography (Cặp font Minimal Swiss hỗ trợ tiếng Việt)
- **Font chính & duy nhất (Single-family Minimal Swiss):** **`Inter`** (hỗ trợ đầy đủ dấu tiếng Việt, đọc rõ cả kích thước nhỏ) kèm fallback hệ thống `'Segoe UI', Arial, sans-serif`.
- **Import chuẩn (nếu thêm Google Fonts vào `apps/web/index.html`):**
  ```css
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  ```
- **Thang chữ (Type Scale):**
  - **Display Hero:** `clamp(1.75rem, 3.2vw, 2.5rem)`, `font-weight: 700`, `line-height: 1.18`
  - **Page Title (`h1`):** `1.75rem` (`28px`), `font-weight: 700`
  - **Section Title (`h2`):** `1.25rem` (`20px`), `font-weight: 700`
  - **Card Title (`h3`):** `1rem` (`16px`), `font-weight: 600`, tối đa 2 dòng (`line-clamp: 2`)
  - **Body / Form:** `0.9375rem` – `1rem` (`15–16px`), `font-weight: 400`, `line-height: 1.5`
  - **Meta / Badge / Caption:** `0.8125rem` (`13px`), `font-weight: 500–600`
- **Giá tiền VNĐ:** Bắt buộc dùng `font-variant-numeric: tabular-nums; font-weight: 700; color: var(--color-green-dark);` để cột giá thẳng hàng và nổi bật nhất trên thẻ tin.

---

## 5. Layout, Spacing & Elevation
- **Chiều rộng tối đa nội dung:** `max-width: 1180px`, `margin: 0 auto`, padding ngang `20px` (mobile `16px`).
- **Thang khoảng cách (Spacing Scale):** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`.
- **Bo góc (Border Radius):**
  - Input / nút nhỏ: `8px–10px`
  - Card / Panel: `12px–14px`
  - Badge / Pill tab: `999px`
- **Kích thước chạm tối thiểu (Accessibility):** Mọi `button`, `a.button`, `input`, `select` phải có `min-height: 44px` (trừ nút phụ `.ui-button-small` `36px`).
- **Chuyển động (Motion):** Chuyển trạng thái hover `0.18s–0.2s ease`, tôn trọng `prefers-reduced-motion: reduce`.

---

## 6. Quy chuẩn Component cốt lõi
1. **ListingCard (Thẻ tin đăng):**
   - Ảnh tỷ lệ cố định `4:3` (`object-fit: cover`), có placeholder gọn khi tin không có ảnh.
   - Chỉ hiển thị tối đa **4 thông tin**: Ảnh → Tiêu đề (tối đa 2 dòng) → Giá VNĐ → Khu vực + Thời gian.
2. **Header (`SiteHeader`):**
   - Cố định chiều cao gọn, tối đa 4–5 mục điều hướng chính (`Trang chủ`, `Danh mục`, `Quản trị`, `Tài khoản`, `＋ Đăng tin`).
3. **Form & Validation:**
   - Nhãn (`label`) đặt phía trên input, lỗi hiển thị ngay bên dưới hoặc qua `Notification` với thông báo tiếng Việt cụ thể.

---

## 7. Anti-Patterns (Những điều CẤM làm)
- **KHÔNG** dùng thêm thư viện CSS khác (Tailwind/Bootstrap/MUI) xen lẫn với CSS variables hiện có.
- **KHÔNG** dùng gradient nhiều màu sặc sỡ hoặc bóng đổ (`box-shadow`) đậm kiểu neon/3D.
- **KHÔNG** nhồi quá 4 trường thông tin hoặc nhiều nút hành động lên một `ListingCard` ở trang chủ/tìm kiếm.
- **KHÔNG** chỉ dùng màu sắc để biểu thị trạng thái (luôn kèm chữ rõ ràng: *Chờ duyệt*, *Đã duyệt*, *Từ chối*, *Đã ẩn*).
- **KHÔNG** bỏ `focus-visible` hoặc làm chữ màu `--color-muted` trên nền xám quá nhạt khiến độ tương phản dưới `4.5:1`.

---

## 8. Cách dùng `MASTER.md` cho các màn hình tiếp theo
Khi cần tạo hoặc chỉnh sửa bất kỳ màn hình mới nào, chỉ cần nhắc ở đầu prompt:
> *"Đọc `design-system/danang-market/MASTER.md` và tuân thủ đúng bảng màu, font chữ, spacing và anti-patterns khi viết giao diện cho màn hình này."*
