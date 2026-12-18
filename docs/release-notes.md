
# RELEASE NOTES – DANANG MARKET

## Phiên bản 0.1.0

### 1. Tổng quan

DaNang Market là dự án website hỗ trợ đăng và tìm kiếm tin đăng tại Đà Nẵng.

Phiên bản hiện tại tập trung vào giao diện nền tảng, các component dùng chung, dữ liệu mẫu và khả năng hiển thị trên nhiều kích thước màn hình.

### 2. Các nội dung đã thực hiện

#### Giao diện và component dùng chung

- Xây dựng Button với các kiểu hiển thị và kích thước.
- Xây dựng Input dùng chung.
- Xây dựng ListingCard hiển thị thông tin tin đăng.
- Xây dựng FilterBar hỗ trợ chọn danh mục.
- Xây dựng Notification hiển thị thông báo.
- Chuẩn hóa CSS dùng chung cho các component.
- Chuẩn hóa màu sắc, kiểu chữ và khoảng cách giữa các thành phần giao diện.
- Điều chỉnh trạng thái hover, focus và disabled.

#### Responsive

- Điều chỉnh giao diện cho desktop.
- Điều chỉnh giao diện cho tablet.
- Điều chỉnh giao diện cho điện thoại.
- Điều chỉnh bố cục danh sách tin đăng theo kích thước màn hình.

#### Dữ liệu mẫu và giao diện trang chủ

- Bổ sung danh mục mẫu.
- Bổ sung các tin đăng minh họa tại Đà Nẵng.
- Hỗ trợ tìm kiếm tin đăng theo từ khóa.
- Hỗ trợ lọc tin đăng theo danh mục.
- Hiển thị thông báo khi không có kết quả phù hợp.

### 3. Kết quả kiểm thử đã xác nhận

- Build API và Web thành công.
- API và Web có thể chạy đồng thời.
- Giao diện trang chủ đã được kiểm tra ở:
  - Mobile: 377 × 812.
  - Tablet: 768 × 1024.
  - Desktop: 1440 × 900.
- Tìm kiếm từ khóa Python hoạt động đúng với dữ liệu mẫu.
- Lọc danh mục Gia dụng hoạt động đúng với dữ liệu mẫu.
- Đã sửa lỗi chưa import CSS dùng chung.
- Đã sửa lỗi hiển thị giá và địa điểm bị dính liền nhau.

### 4. Giới hạn hiện tại

- Một số tin đăng đang sử dụng vùng ảnh thay thế do chưa có ảnh minh họa.
- Nút Đăng nhập và Đăng tin trên giao diện hiện chưa được kích hoạt.
- Các chức năng nghiệp vụ chưa được xác nhận hoàn chỉnh trong phạm vi kiểm thử giao diện này.
- Các trang thuộc module khác cần tiếp tục kiểm thử sau khi tích hợp.

### 5. Tài liệu liên quan

- README.md: Hướng dẫn cài đặt và chạy dự án.
- docs/ui-testing-checklist.md: Checklist kiểm thử giao diện.
- docs/architecture.md: Tài liệu kiến trúc dự án.
