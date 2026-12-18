# Hướng dẫn tích hợp module Uyên

## Phạm vi đã cập nhật

- Trang duyệt tin theo mẫu đã duyệt: header, banner Đà Nẵng, ô tìm kiếm, danh mục nổi bật, bộ lọc trái và lưới tin bên phải.
- Danh mục con trong giao diện lọc theo cụm từ trên tiêu đề/mô tả (ví dụ Laptop, Xe máy); chưa phải quan hệ danh mục cha-con lưu trong database.
- Bộ lọc từ khóa, danh mục, khu vực, giá tối thiểu/tối đa.
- Sắp xếp mới nhất/cũ nhất/giá tăng/giá giảm.
- Phân trang 12 tin mỗi trang.
- Trạng thái đang tải, lỗi truy vấn, không có kết quả và danh mục không hợp lệ.
- Thẻ tin dẫn sang trang chi tiết theo `listingHref` hiện có.
- Logo thương hiệu dạng túi mua sắm + con trỏ thao tác màu cam (theo mẫu đã chọn).
- Bộ 21 test case tại `docs/kiem-thu-phan-uyen.md`.

## File chính đã sửa/thêm

- `apps/web/src/features/browse/BrowsePage.tsx`
- `apps/web/src/features/browse/browse.css`
- `apps/web/src/components/BrandLogo.tsx` (mới)
- `apps/web/src/components/SiteHeader.tsx`
- `apps/web/src/components/SiteFooter.tsx`
- `docs/kiem-thu-phan-uyen.md` (mới)

## Cách chạy

Tại thư mục gốc dự án:

```bash
npm install
npm run dev
```

Mở địa chỉ Vite được in trong terminal, sau đó vào mục **Danh mục** hoặc thêm `#browse` vào URL.

## Lưu ý cần thống nhất với nhóm trước khi nghiệm thu

1. Migration trong repository đang dùng PostgreSQL (`pg`, cổng mặc định 5432), không phải MySQL.
2. `apps/api/src/listings/store.ts` hiện có dữ liệu tin đăng trong bộ nhớ để demo; danh sách và bộ lọc `GET /api/listings` đang chạy trên dữ liệu đó. Cần thống nhất với Bảo Duy nếu nhóm đã chuyển phần này sang truy vấn PostgreSQL.
3. Bảng `danh_muc` hiện chỉ có danh mục cấp một, chưa có `ma_danh_muc_cha` hoặc bảng danh mục con. Vì vậy giao diện hiện hỗ trợ danh mục cấp một đúng dữ liệu hiện có; để có danh mục con thật sự cần bổ sung cấu trúc dữ liệu và API tương ứng.
4. Nhãn danh mục hiển thị bám theo các nhóm của dự án; giá trị gửi lên API khớp tên danh mục trong dữ liệu đang dùng (ví dụ nhóm Sách hiển thị nhãn “Sách & Học tập”).
5. API `GET /api/listings` hỗ trợ thêm tham số `subcategory`; tham số này tìm cụm từ trong tiêu đề/mô tả sau khi lọc danh mục cha.
6. Đã kiểm tra `npm run typecheck`: đạt. Nhóm test API danh sách/chi tiết/tìm kiếm/lọc/sắp xếp/danh mục con/liên hệ đã chạy 14 test và đạt 14/14.
7. Build giao diện chưa được xác minh trong môi trường Linux này vì bộ `node_modules` đi kèm file gốc chứa native binding Windows; khi chạy trên máy nhóm, cần `npm install` để cài đúng dependency theo hệ điều hành.
8. Các test giao diện thủ công vẫn cần chụp ảnh minh chứng và ghi Pass/Fail trên máy nhóm.
