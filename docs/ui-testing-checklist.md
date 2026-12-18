
# UI TESTING CHECKLIST – DANANG MARKET

## 1. Thông tin kiểm thử

- Dự án: DaNang Market
- Người thực hiện: Hằng
- Phạm vi: Kiểm thử giao diện dùng chung và giao diện trang chủ
- Hệ điều hành: Windows
- Trình duyệt: Google Chrome
- Ngày kiểm thử: 18/12/2026

## 2. Kiểm thử responsive

| STT | Kích thước màn hình | Nội dung kiểm tra | Kết quả |
|---|---|---|---|
| 1 | Mobile 377 × 812 | Hiển thị giao diện trang chủ | PASS |
| 2 | Mobile 377 × 812 | Header và menu điều hướng | PASS |
| 3 | Mobile 377 × 812 | Danh sách tin đăng hiển thị một cột | PASS |
| 4 | Mobile 377 × 812 | Giá và địa điểm hiển thị riêng biệt | PASS |
| 5 | Tablet 768 × 1024 | Danh sách tin đăng hiển thị hai cột | PASS |
| 6 | Tablet 768 × 1024 | Nội dung các thẻ tin đăng | PASS |
| 7 | Desktop 1440 × 900 | Danh sách tin đăng hiển thị ba cột | PASS |
| 8 | Desktop 1440 × 900 | Khoảng cách và bố cục các thẻ | PASS |

## 3. Kiểm tra hiển thị component dùng chung

| STT | Component | Nội dung kiểm tra | Kết quả |
|---|---|---|---|
| 1 | Button | Hiển thị kiểu nút và trạng thái disabled | PASS |
| 2 | Input | Hiển thị ô nhập và trạng thái focus | PASS |
| 3 | ListingCard | Hiển thị tên, mô tả, giá và địa điểm | PASS |
| 4 | ListingCard | Hiển thị vùng thay thế khi không có ảnh | PASS |
| 5 | FilterBar | Hiển thị danh sách lựa chọn danh mục | PASS |
| 6 | Notification | Có thông báo khi không tìm thấy tin đăng | PASS |

## 4. Kiểm thử tìm kiếm và lọc

| STT | Chức năng | Dữ liệu kiểm thử | Kết quả |
|---|---|---|---|
| 1 | Tìm kiếm | Python | PASS |
| 2 | Tìm kiếm | Hiển thị tin Sách lập trình Python | PASS |
| 3 | Lọc danh mục | Gia dụng | PASS |
| 4 | Lọc danh mục | Hiển thị tin Bàn học gỗ nhỏ gọn | PASS |
| 5 | Kết hợp tìm kiếm và lọc | Điều kiện không khớp | PASS |
| 6 | Thông báo kết quả rỗng | Không tìm thấy tin đăng phù hợp | PASS |

## 5. Lỗi phát hiện và cách khắc phục

### Lỗi 1: CSS component chưa được áp dụng

- Hiện tượng: Các thẻ tin đăng hiển thị gần giống văn bản thông thường.
- Nguyên nhân: Chưa import file shared.css trong HomePage.tsx.
- Cách khắc phục: Bổ sung import '../../components/shared.css'.
- Kết quả: CSS của các component được áp dụng.

### Lỗi 2: Giá và địa điểm bị dính liền nhau

- Hiện tượng: Giá và địa điểm hiển thị trên cùng một dòng.
- Cách khắc phục: Điều chỉnh CSS bố cục phần giá và địa điểm.
- Kết quả: Giá và địa điểm hiển thị thành hai dòng riêng biệt.

## 6. Các nội dung chưa kiểm thử

- [ ] Kiểm tra toàn bộ biểu mẫu trong dự án.
- [ ] Kiểm tra kích thước và thao tác của tất cả nút bấm.
- [ ] Kiểm tra toàn bộ liên kết và điều hướng.
- [ ] Kiểm tra tràn nội dung trên các trang khác ngoài trang chủ.
- [ ] Kiểm tra ảnh thực tế khi có dữ liệu ảnh.
- [ ] Kiểm tra Footer ở các kích thước màn hình.
- [ ] Kiểm tra các trang thuộc những module khác sau khi tích hợp.

## 7. Kết luận

Đã kiểm thử giao diện trang chủ DaNang Market ở ba kích thước:
- Mobile: 377 × 812.
- Tablet: 768 × 1024.
- Desktop: 1440 × 900.

Các component dùng chung đã được áp dụng vào trang chủ.
Chức năng tìm kiếm và lọc danh mục với dữ liệu mẫu hoạt động đúng trong các trường hợp đã kiểm thử.

Đã phát hiện và khắc phục lỗi import CSS component và lỗi hiển thị giá, địa điểm.

Các nội dung chưa kiểm thử được giữ lại để tiếp tục kiểm tra trong quá trình tích hợp toàn bộ dự án.
