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

| Mã test | Kết quả thực tế | Pass/Fail | Ghi chú |
|---|---|---|---|
| TC01 | Danh sách mặc định hiển thị 44 tin đã duyệt và phân trang | Pass | Kiểm tra giao diện và API |
| TC02 | Lọc Đồ điện tử chỉ trả tin thuộc danh mục này | Pass | API và giao diện đồng nhất |
| TC03 | Lọc Xe cộ chỉ trả tin thuộc danh mục này | Pass | API và giao diện đồng nhất |
| TC04 | Danh mục không hợp lệ hiển thị trạng thái không tồn tại | Pass | Kiểm tra bằng URL danh mục giả |
| TC05 | Từ khóa iPhone trả các tin có iPhone trong tiêu đề | Pass | Kiểm tra UI và API |
| TC06 | Từ khóa zzzzzz hiển thị không có tin phù hợp | Pass | Kiểm tra UI |
| TC07 | Lọc Hải Châu chỉ trả tin thuộc khu vực này | Pass | Kiểm tra API |
| TC08 | Lọc giá từ 1.000.000 loại bỏ tin thấp hơn mức này | Pass | Kiểm tra API |
| TC09 | Lọc giá đến 5.000.000 loại bỏ tin cao hơn mức này | Pass | Kiểm tra API |
| TC10 | Kết hợp danh mục, khu vực và khoảng giá đúng đồng thời | Pass | Kiểm tra API |
| TC11 | Đặt lại bộ lọc hiển thị lại danh sách mặc định | Pass | Kiểm tra UI |
| TC12 | Giá từ lớn hơn giá đến hiển thị thông báo không hợp lệ | Pass | Kiểm tra UI |
| TC13 | Giá âm bị API từ chối HTTP 400 | Pass | API trả 400; input cũng có ràng buộc số không âm |
| TC14 | Sắp xếp giá tăng dần đúng thứ tự | Pass | Kiểm tra API |
| TC15 | Sắp xếp giá giảm dần đúng thứ tự | Pass | Kiểm tra API |
| TC16 | Sắp xếp mới nhất đúng thứ tự ngày tạo giảm dần | Pass | Kiểm tra API |
| TC17 | Chuyển trang kế tiếp cập nhật URL và danh sách | Pass | Kiểm tra nút trang tiếp theo |
| TC18 | Giao diện có trạng thái đang tải dữ liệu | Pass | Component hiển thị thông báo đang tải |
| TC19 | API lỗi hiển thị trạng thái không thể tải dữ liệu | Pass | Kiểm tra bằng cách chặn API |
| TC20 | Tin không có ảnh hiển thị placeholder | Pass | Có dữ liệu mẫu không ảnh trong API |
| TC21 | Lọc Điện tử + Laptop trả đúng danh mục và từ khóa Laptop | Pass | Kiểm tra API và UI |

## Tổng kết

- API tự động: 43/43 test pass.
- Kiểm thử module Uyên bằng Playwright/API: 21/21 test pass.
- Đã kiểm tra mobile ở 390px; sau khi sửa banner, trang danh sách và danh mục không còn tràn ngang.

## Ảnh minh chứng kiểm thử

- [Trang danh mục trên desktop](./kiem-thu-uyen-evidence/01-danh-muc-desktop.png)
- [Danh sách tin trên desktop](./kiem-thu-uyen-evidence/02-danh-sach-desktop.png)
- [Trạng thái không có kết quả tìm kiếm](./kiem-thu-uyen-evidence/03-khong-co-ket-qua.png)
- [Trạng thái danh mục không hợp lệ](./kiem-thu-uyen-evidence/04-danh-muc-khong-hop-le.png)
- [Danh sách tin trên mobile 390px](./kiem-thu-uyen-evidence/05-danh-sach-mobile.png)
