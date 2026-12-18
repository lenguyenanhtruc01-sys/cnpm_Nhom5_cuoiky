# Kiểm thử module Uyên – Danh mục, danh sách tin, tìm kiếm và lọc

Các test case dưới đây dùng để kiểm thử giao diện `#browse` và API `GET /api/listings`.

| Mã | Dữ liệu / thao tác | Kết quả mong đợi |
|---|---|---|
| TC01 | Mở `#browse` không có tham số | Hiển thị danh sách tin đã duyệt; có danh mục nổi bật |
| TC02 | Chọn danh mục `Đồ điện tử` | Chỉ hiển thị tin thuộc Đồ điện tử |
| TC03 | Chọn danh mục `Xe cộ` | Chỉ hiển thị tin thuộc Xe cộ |
| TC04 | Chọn danh mục không có trong danh mục hợp lệ | Hiển thị “Danh mục không tồn tại” |
| TC05 | Tìm từ khóa có trong tiêu đề tin | Hiển thị các tin phù hợp từ khóa |
| TC06 | Tìm từ khóa không có kết quả | Hiển thị trạng thái không tìm thấy tin |
| TC07 | Lọc khu vực Hải Châu | Chỉ hiển thị tin ở Hải Châu |
| TC08 | Lọc giá tối thiểu 1.000.000 | Không hiển thị tin có giá thấp hơn mức tối thiểu |
| TC09 | Lọc giá tối đa 5.000.000 | Không hiển thị tin có giá cao hơn mức tối đa |
| TC10 | Kết hợp danh mục, khu vực và khoảng giá | Mỗi kết quả thỏa mãn đồng thời tất cả điều kiện |
| TC11 | Bỏ trống toàn bộ bộ lọc | Hiển thị danh sách mặc định |
| TC12 | Giá tối thiểu lớn hơn giá tối đa | Hiển thị thông báo giá không hợp lệ, không gửi truy vấn |
| TC13 | Giá âm | Không chấp nhận giá âm |
| TC14 | Chọn sắp xếp giá tăng dần | Giá tin đăng tăng dần |
| TC15 | Chọn sắp xếp giá giảm dần | Giá tin đăng giảm dần |
| TC16 | Chọn mới đăng trước | Tin có ngày đăng mới hơn đứng trước |
| TC17 | Chuyển trang tiếp theo | Hiển thị nhóm tin kế tiếp, số trang cập nhật |
| TC18 | Đang tải dữ liệu | Hiển thị trạng thái “Đang tải tin đăng...” |
| TC19 | API trả lỗi | Hiển thị thông báo lỗi và nút thử lại |
| TC20 | Tin có ảnh rỗng | Thẻ tin hiển thị placeholder “Chưa có hình ảnh” |
| TC21 | Chọn danh mục Điện tử → danh mục con Laptop | Chỉ hiển thị tin có từ “Laptop” trong tiêu đề/mô tả và thuộc danh mục Điện tử |

## Biên bản thực hiện

| Mã test | Kết quả thực tế | Pass/Fail | Ảnh minh chứng / ghi chú |
|---|---|---|---|
| TC01–TC21 | Điền sau khi chạy kiểm thử trên máy nhóm | Chưa chạy | Chụp màn hình từng trường hợp quan trọng |

> Lưu ý: Không đánh dấu Pass trước khi thực sự chạy test trên môi trường có API và dữ liệu mẫu.
