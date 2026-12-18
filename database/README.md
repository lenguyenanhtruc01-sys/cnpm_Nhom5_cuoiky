# Cơ sở dữ liệu DaNang Market (PostgreSQL)

Cơ sở dữ liệu sử dụng **PostgreSQL**, đặt tên bảng và cột bằng **tiếng Việt không dấu (`snake_case`)** để thống nhất với nghiệp vụ đồ án và dễ truy vấn.

## Sơ đồ quan hệ (ERD)

```mermaid
erDiagram
    nguoi_dung ||--o{ tin_dang : "dang"
    danh_muc ||--o{ tin_dang : "phan_loai"
    tin_dang ||--o{ hinh_anh_tin_dang : "co_anh"
    nguoi_dung ||--o{ tin_yeu_thich : "luu"
    tin_dang ||--o{ tin_yeu_thich : "duoc_luu"
    tin_dang ||--o{ lien_he_tin_dang : "nhan_lien_he"
    tin_dang ||--o{ bao_cao_tin_dang : "bi_bao_cao"
    nguoi_dung ||--o{ bao_cao_tin_dang : "gui_bao_cao"
```

## Danh sách các bảng

| Tên bảng | Ý nghĩa | Khóa chính | Ghi chú chính |
|---|---|---|---|
| `nguoi_dung` | Tài khoản người dùng & quản trị viên | `ma_nguoi_dung` | `vai_tro`: `nguoi_dung` \| `quan_tri_vien` |
| `danh_muc` | Danh mục sản phẩm | `ma_danh_muc` | `duong_dan` duy nhất (slug) |
| `tin_dang` | Tin rao vặt mua bán | `ma_tin_dang` | `trang_thai`: `cho_duyet` \| `da_duyet` \| `tu_choi` \| `da_an` \| `da_xoa` |
| `hinh_anh_tin_dang` | Danh sách ảnh của tin đăng | `ma_hinh_anh` | `thu_tu` sắp xếp hiển thị |
| `tin_yeu_thich` | Tin người dùng đã lưu | `(ma_nguoi_dung, ma_tin_dang)` | Khóa chính kép |
| `lien_he_tin_dang` | Lịch sử biểu mẫu liên hệ người bán | `ma_lien_he` | Lưu tên, SĐT, nội dung |
| `bao_cao_tin_dang` | Báo cáo tin đăng vi phạm | `ma_bao_cao` | `trang_thai`: `cho_xu_ly` \| `da_xu_ly` \| `bo_qua` |

## Cách khởi tạo trên PostgreSQL

1. Tạo database mới:
   ```sql
   CREATE DATABASE danang_market;
   ```
2. Chạy file khởi tạo bảng và dữ liệu mẫu:
   ```bash
   psql -U postgres -d danang_market -f database/migrations/001_khoi_tao_csdl.sql
   psql -U postgres -d danang_market -f database/seeds/001_du_lieu_mau.sql
   ```
3. Cấu hình chuỗi kết nối trong `apps/api/.env`:
   ```env
   DATABASE_URL=postgresql://postgres:mat_khau@localhost:5432/danang_market
   JWT_SECRET=khoa_bi_mat_cua_nhom
   ```
   *(Lưu ý: khi chưa cấu hình `DATABASE_URL`, API tự chạy ở chế độ dữ liệu bộ nhớ để phục vụ Unit Test và demo nhanh.)*
