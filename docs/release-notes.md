# RELEASE NOTES – DANANG MARKET

## Phiên bản 0.1.0

## 1. Tổng quan

DaNang Market là website rao vặt mua bán trực tuyến hướng đến cộng đồng tại Đà Nẵng. Phiên bản 0.1.0 cung cấp giao diện người dùng, API REST, chức năng tài khoản/tin đăng, kiểm duyệt cơ bản, tìm kiếm/lọc và tài liệu bàn giao.

Dự án tham khảo mô hình Chợ Tốt nhưng không sử dụng tên thương hiệu, dữ liệu hoặc hình ảnh thuộc quyền của Chợ Tốt trong mã nguồn của DaNang Market.

## 2. Chức năng đã hoàn thành

| Nhóm chức năng | Nội dung | Trạng thái |
|---|---|---|
| Trang chủ | Header, logo, tìm kiếm tổng quan, danh mục nổi bật và tin mới | Hoàn thành |
| Danh mục | Danh mục chính, danh mục con và danh sách theo khu vực | Hoàn thành |
| Tìm kiếm và lọc | Từ khóa, danh mục, khu vực, khoảng giá | Hoàn thành |
| Sắp xếp và phân trang | Mới nhất, cũ nhất, giá tăng/giảm, phân trang | Hoàn thành |
| Chi tiết tin | Hình ảnh, tiêu đề, giá, mô tả, địa điểm, người bán và tin tương tự | Hoàn thành |
| Yêu thích | Lưu/bỏ lưu tin đã đăng nhập | Hoàn thành |
| Liên hệ | Gửi thông tin liên hệ người bán với validation | Hoàn thành |
| Tài khoản | Đăng ký, đăng nhập, đăng xuất, xem/cập nhật tài khoản | Hoàn thành |
| Đặt lại mật khẩu | Tạo OTP có thời hạn ngẫu nhiên, xác minh và đổi mật khẩu | Hoàn thành cơ chế; chưa tích hợp email thực tế |
| Đăng tin | Tạo tin, upload ảnh base64, trạng thái chờ duyệt | Hoàn thành |
| Quản lý tin cá nhân | Xem, sửa, xóa và theo dõi trạng thái | Hoàn thành |
| Quản trị | Duyệt, từ chối, ẩn tin và xử lý báo cáo | Hoàn thành |
| Responsive | Desktop, tablet và mobile | Hoàn thành |
| PostgreSQL | Migration/schema/seed và store kết nối PostgreSQL | Có tài nguyên nhưng cần cấu hình riêng và xác nhận kết nối |

## 3. Các thay đổi và lỗi đã sửa

- Cập nhật README và Release Notes để phản ánh đúng source code thay vì mô tả khởi tạo.
- Sửa tài liệu sai lệch về trạng thái đăng ký, đăng nhập, đăng tin, chi tiết tin và quản trị.
- Bổ sung OTP ngẫu nhiên có thời hạn thay cho mã demo cố định.
- Loại OTP khỏi nội dung phản hồi API quên mật khẩu.
- Bổ sung JWT secret bắt buộc trong production thay cho secret mặc định.
- Bổ sung giới hạn CORS theo biến môi trường production.
- Bổ sung kiểm tra nội dung và magic bytes cho upload ảnh.
- Bổ sung trạng thái loading, không có kết quả và lỗi truy vấn cho giao diện.
- Bổ sung thống nhất lệnh build, typecheck, lint và test theo manifest hiện tại.

## 4. Công nghệ sử dụng

- Frontend: React 19.3.1, Vite 8.4.4 và TypeScript 7.0.2.
- Backend: Node.js 24.20.0, Express 5.x và TypeScript.
- Cơ sở dữ liệu: PostgreSQL với `pg 8.23.1`.
- Cấu hình: dotenv.
- Frontend test: Vitest, Testing Library và jsdom.
- API test: Node.js Test Runner.
- Lint: oxlint.
- Package: npm workspaces.
- Quản lý mã nguồn: Git/GitHub.

## 5. Thành viên và tỷ lệ đóng góp

| STT | Họ và tên | Vai trò | Tỷ lệ đóng góp |
|---:|---|---|---:|
| 1 | Lê Nguyễn Anh Trúc | Nhóm trưởng | 100% |
| 2 | Huỳnh Phương Uyên | Thành viên | 100% |
| 3 | Dương Bảo Duy | Thành viên | 100% |
| 4 | Phan Thanh Trúc | Thành viên | 98% |
| 5 | Võ Thị Trường Vy | Thành viên | 98% |
| 6 | Nguyễn Thị Thúy Hằng | Thành viên | 95% |

## 6. Phân công công việc

### Lê Nguyễn Anh Trúc – Nhóm trưởng (100%)

Phân tích yêu cầu, thống nhất phạm vi, xây dựng trang chủ, thiết lập quy ước repository và quy trình Git/Pull Request, điều phối tiến độ, rà soát/tích hợp module, kiểm tra luồng tổng thể và nghiệm thu.

Sản phẩm: trang chủ, tài liệu kiến trúc/quy ước code, mã nguồn tích hợp và checklist nghiệm thu.

### Huỳnh Phương Uyên (100%)

Xây dựng trang danh mục/danh mục con, danh sách tin, thẻ tin, tìm kiếm, lọc, sắp xếp, phân trang, trạng thái loading/không có kết quả/lỗi truy vấn và test case liên quan.

Sản phẩm: trang danh mục/danh sách tin, chức năng tìm kiếm/lọc/sắp xếp/phân trang, test case và minh chứng kiểm thử.

### Dương Bảo Duy (100%)

Thiết kế ERD/schema/migration/dữ liệu mẫu, nghiệp vụ truy vấn CRUD, quyền sở hạn và kiểm duyệt, công cụ Unit Test, test truy vấn/quyền/trạng thái duyệt và tổng hợp kết quả.

Sản phẩm: ERD/schema, migration, nghiệp vụ quản trị/phân quyền, Unit Test và báo cáo kiểm thử.

### Phan Thanh Trúc (98%)

Xây dựng đăng ký, đăng nhập, đăng xuất, thông tin cá nhân, form đăng tin, upload ảnh, quản lý tin cá nhân, quyền sở hữu và test case.

Sản phẩm: tài khoản, đăng tin, quản lý tin cá nhân, test case và hướng dẫn người dùng.

### Võ Thị Trường Vy (98%)

Xây dựng trang chi tiết, thông tin người bán, tin không tồn tại/chờ duyệt/ẩn/xóa, lưu/bỏ lưu tin, liên hệ và tin tương tự; bổ sung tài liệu và test case liên quan.

Sản phẩm: trang chi tiết, yêu thích/liên hệ, tài liệu thiết kế, test case và minh chứng.

### Nguyễn Thị Thúy Hằng (95%)

Xây dựng và chuẩn hóa component giao diện, responsive, dữ liệu minh họa, checklist giao diện, Release Notes và hướng dẫn cài đặt/chạy.

Sản phẩm: component dùng chung, giao diện responsive, dữ liệu mẫu, checklist, Release Notes và hướng dẫn cài đặt.

## 7. Phân công 4 hạng mục bài tập lớn

- **Requirement & Design:** Lê Nguyễn Anh Trúc điều phối; Huỳnh Phương Uyên mô tả danh mục/tìm kiếm; Võ Thị Trường Vy mô tả chi tiết/tương tác; Dương Bảo Duy thiết kế ERD; Nguyễn Thị Thúy Hằng chuẩn hóa UI; các thành viên đóng góp luồng module.
- **Source Code:** Mỗi thành viên phát triển module được giao; Lê Nguyễn Anh Trúc rà soát và tích hợp.
- **Unit Test:** Dương Bảo Duy thiết lập công cụ/tổng hợp; từng thành viên viết test cho chức năng phụ trách.
- **Release Notes:** Nguyễn Thị Thúy Hằng biên soạn; thành viên cung cấp nội dung; Lê Nguyễn Anh Trúc rà soát bản cuối.

## 8. Hướng dẫn cài đặt và chạy

Mở terminal tại thư mục gốc repository:

```powershell
npm.cmd ci
Copy-Item apps/api/.env.example apps/api/.env
npm.cmd run dev
```

Truy cập:

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`
- Health: `http://localhost:3001/api/health`

Để chạy PostgreSQL, tạo database `danang_market`, điền `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` và `JWT_SECRET` vào `apps/api/.env`, sau đó chạy:

```powershell
psql -U postgres -d danang_market -f database/migrations/001_khoi_tao_csdl.sql
psql -U postgres -d danang_market -f database/migrations/002_bo_sung_ma_nguoi_dung_code.sql
psql -U postgres -d danang_market -f database/seeds/001_du_lieu_mau.sql
```

## 9. Hướng dẫn kiểm thử

Từ thư mục gốc:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

Frontend test:

```powershell
cd apps/web
npm.cmd run test:run
```

API test:

```powershell
cd apps/api
npm.cmd test
```

## 10. Kết quả kiểm thử

- Frontend unit test: 24 test pass.
- API test: 43 test pass.
- TypeScript typecheck: pass.
- Vite production build: pass.
- Lint: chạy thành công; một số React hook warning cần tiếp tục kiểm tra ở phiên bản sau.

## 11. Hạn chế và lỗi còn tồn tại

- Nhà cung cấp email thực tế chưa được cấu hình; quên mật khẩu chưa gửi email cho người dùng.
- PostgreSQL có migration/schema/seed nhưng kết nối chưa được xác nhận thành công trên mọi máy chạy dự án do thiếu thông tin tài khoản/mật khẩu PostgreSQL của từng môi trường.
- Dữ liệu demo/fallback chỉ nhằm hỗ trợ test hoặc khi thiếu cấu hình, không thay thế mục tiêu lưu trữ PostgreSQL dài hạn.
- Một số ảnh ngoài repository có thể phụ thuộc dịch vụ hoặc mạng bên ngoài.
- Cần bổ sung test tích hợp database và test luồng frontend-backend trong môi trường PostgreSQL thực tế.

## 12. Tài liệu liên quan

- `README.md`: giới thiệu, cấu trúc, cài đặt và test.
- `docs/architecture.md`: kiến trúc dự án.
- `docs/huong-dan-module-uyen.md`: hướng dẫn module danh mục/danh sách.
- `docs/kiem-thu-phan-uyen.md`: test case module Uyên.
- `docs/ui-testing-checklist.md`: checklist kiểm thử giao diện.
- `database/README.md`: cấu trúc PostgreSQL.
