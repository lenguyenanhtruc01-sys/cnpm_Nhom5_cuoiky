# DaNang Market

![Trạng thái dự án](https://img.shields.io/badge/tr%E1%BA%A1ng%20th%C3%A1i-0.1.0-blue)
![React](https://img.shields.io/badge/React-19.3.1-61DAFB)
![Vite](https://img.shields.io/badge/Vite-8.4.4-646CFF)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178C6)

**DaNang Market** là website rao vặt mua bán trực tuyến phục vụ người mua, người bán và quản trị viên tại thành phố Đà Nẵng. Dự án tham khảo mô hình Chợ Tốt về cách tổ chức trải nghiệm nhưng sử dụng tên thương hiệu, mã nguồn, dữ liệu mẫu và hình ảnh do nhóm tự xây dựng hoặc có quyền sử dụng.

## Mục lục

- [Giới thiệu](#giới-thiệu)
- [Mục tiêu](#mục-tiêu)
- [Trạng thái chức năng](#trạng-thái-chức-năng)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Yêu cầu môi trường](#yêu-cầu-môi-trường)
- [Cài đặt và chạy dự án](#cài-đặt-và-chạy-dự-án)
- [Cấu hình PostgreSQL](#cấu-hình-postgresql)
- [Biến môi trường](#biến-môi-trường)
- [Kiểm tra và kiểm thử](#kiểm-tra-và-kiểm-thử)
- [Thông tin nhóm](#thông-tin-nhóm)
- [Phân công công việc](#phân-công-công-vệc)
- [Phân công 4 hạng mục bài tập lớn](#phân-công-4-hạng-mục-bài-tập-lớn)
- [Hạn chế và hướng phát triển](#hạn-chế-và-hướng-phát-triển)

## Giới thiệu

DaNang Market hỗ trợ:

- Khám phá danh mục và tin đăng tại Đà Nẵng.
- Tìm kiếm, lọc, sắp xếp và phân trang tin đăng.
- Xem chi tiết, hình ảnh, thông tin người bán và tin tương tự.
- Lưu tin yêu thích và gửi liên hệ cho người bán.
- Đăng ký, đăng nhập, cập nhật tài khoản và đặt lại mật khẩu.
- Đăng, sửa, xóa và theo dõi trạng thái tin cá nhân.
- Kiểm duyệt tin và xử lý báo cáo dành cho quản trị viên.

## Mục tiêu

- Tạo nền tảng rao vặt trực tuyến dễ sử dụng cho khu vực Đà Nẵng.
- Kết nối người mua và người bán qua tin đăng và biểu mẫu liên hệ.
- Hỗ trợ quản trị viên duyệt, từ chối, ẩn và xử lý tin đăng.
- Thực hành phát triển monorepo, REST API, kiểm thử, kiểm duyệt mã nguồn và tích hợp nhóm.

## Trạng thái chức năng

### Đã triển khai

- Trang chủ responsive với header, tìm kiếm, danh mục nổi bật và tin mới.
- Danh mục, danh mục con và trang danh sách tin.
- Tìm kiếm theo từ khóa, lọc danh mục/khu vực/khoảng giá, sắp xếp và phân trang.
- Trạng thái tải dữ liệu, không có kết quả và lỗi truy vấn.
- Trang chi tiết tin với ảnh, thông tin sản phẩm, người bán, tin tương tự, lưu tin và liên hệ.
- Đăng ký, đăng nhập, đăng xuất, xem/cập nhật tài khoản và đặt lại mật khẩu.
- Đăng tin, sửa tin, xóa mềm tin và quản lý tin cá nhân.
- Upload ảnh base64 và phục vụ ảnh qua API.
- Kiểm duyệt tin: duyệt, từ chối, ẩn và xem danh sách quản trị.
- Xử lý báo cáo tin đăng.
- API kiểm tra sức khỏe và kết nối cơ sở dữ liệu.
- Dữ liệu mẫu khi chạy kiểm thử hoặc khi cấu hình PostgreSQL chưa được cung cấp.

### Chưa đạt trạng thái vận hành hoàn chỉnh

- Chưa có nhà cung cấp email thực tế để gửi OTP quên mật khẩu.
- PostgreSQL, migration và seed đã có trong repository nhưng cần mật khẩu/cấu hình môi trường hợp lệ để kết nối và xác nhận chạy bền trên máy từng người.
- Một số thư viện hoặc dữ liệu ảnh bên ngoài có thể phụ thuộc mạng khi hiển thị.

## Công nghệ sử dụng

| Thành phần | Công nghệ | Phiên bản hoặc công cụ |
|---|---|---|
| Ngôn ngữ | TypeScript, JavaScript | TypeScript 7.0.2 |
| Frontend | React | 19.3.1 |
| Công cụ frontend | Vite | 8.4.4 |
| Runtime backend | Node.js | 24.20.0 |
| Backend | Express | `^5.1.0` trong `apps/api/package.json` |
| Cơ sở dữ liệu | PostgreSQL | Schema và migration trong `database/` |
| PostgreSQL client | `pg` | `^8.23.1` |
| Cấu hình môi trường | dotenv | `^16.6.1` |
| Kiểm thử frontend | Vitest | `^5.1.2` |
| Kiểm thử API | Node.js Test Runner | `node --test` |
| Kiểm thử component | Testing Library, jsdom | Có trong workspace frontend |
| Lint | oxlint | `^1.97.0` |
| Package manager | npm workspaces | `npm@11.19.0` |
| Quản lý mã nguồn | Git/GitHub | Quy trình branch và Pull Request |

## Cấu trúc thư mục

```text
cnpm_Nhom5_cuoiky-main/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── auth/          # JWT, mật khẩu, xác thực và tài khoản
│   │   │   ├── listings/      # Danh sách, chi tiết, tin yêu thích, liên hệ
│   │   │   ├── admin/         # Route quản trị
│   │   │   ├── uploads/       # Upload và phục vụ hình ảnh
│   │   │   ├── app.ts         # Thiết lập Express và routes
│   │   │   ├── db.ts          # Kết nối PostgreSQL
│   │   │   └── server.ts      # CORS, middleware và khởi động server
│   │   ├── test/              # Unit/API test Node.js
│   │   ├── .env.example
│   │   └── package.json
│   └── web/
│       ├── src/
│       │   ├── components/    # Header, footer, button, input và component dùng chung
│       │   ├── features/      # Trang chủ, danh mục, chi tiết, tài khoản, quản trị
│       │   ├── services/      # Gọi API, xác thực và điều hướng hash
│       │   └── main.tsx
│       └── package.json
├── database/
│   ├── migrations/            # Schema PostgreSQL
│   ├── seeds/                 # Dữ liệu khởi tạo
│   └── README.md
├── docs/
│   ├── architecture.md
│   ├── huong-dan-module-uyen.md
│   ├── kiem-thu-phan-uyen.md
│   ├── kiem-thu-uyen-evidence/
│   ├── release-notes.md
│   ├── ui-testing-checklist.md
│   └── listing-detail.md
├── package.json               # npm workspaces và lệnh chung
├── package-lock.json
└── README.md
```

## Yêu cầu môi trường

- Windows, macOS hoặc Linux có runtime tương thích.
- Node.js `>=22.18.0`; phiên bản được ghim trong `.nvmrc` là `24.20.0`.
- npm `11.19.0` được ghi trong manifest.
- PostgreSQL nếu muốn chạy lưu trữ dữ liệu lâu dài thay vì fallback test/demo.
- Git để clone và quản lý mã nguồn.

## Cài đặt và chạy dự án

Mở terminal tại thư mục gốc repository.

### 1. Clone và cài dependencies

```bash
git clone <repository-url>
cd cnpm_Nhom5_cuoiky-main
npm ci
```

Nếu repository đã tồn tại, bỏ bước clone và đặt terminal tại thư mục gốc.

### 2. Tạo file cấu hình

PowerShell:

```powershell
Copy-Item apps/api/.env.example apps/api/.env
```

macOS/Linux:

```bash
cp apps/api/.env.example apps/api/.env
```

Không commit file `.env` chứa thông tin xác thực.

### 3. Khởi động cùng frontend và backend

Từ thư mục gốc:

```powershell
npm.cmd run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`
- Vite proxy `/api` tới backend.

### 4. Chạy riêng từng phần

Backend:

```powershell
npm.cmd run dev:api
```

Frontend:

```powershell
npm.cmd run dev:web
```

### 5. Kiểm tra API

```text
GET http://localhost:3001/api/health
GET http://localhost:3001/api/health/db
```

## Cấu hình PostgreSQL

Tạo database và áp dụng migration:

```sql
CREATE DATABASE danang_market;
```

Chạy migration và seed từ thư mục gốc. Hãy thay các đường dẫn hoặc thông tin đăng nhập phù hợp với PostgreSQL đang sử dụng:

```powershell
psql -U postgres -d danang_market -f database/migrations/001_khoi_tao_csdl.sql
psql -U postgres -d danang_market -f database/migrations/002_bo_sung_ma_nguoi_dung_code.sql
psql -U postgres -d danang_market -f database/seeds/001_du_lieu_mau.sql
```

Sau đó cập nhật `apps/api/.env` với `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` và `PGPASSWORD`.

## Biến môi trường

Mẫu cấu hình nằm tại [`apps/api/.env.example`](./apps/api/.env.example).

| Tên biến | Bắt buộc production | Mục đích |
|---|---|---|
| `PORT` | Không | Cổng API, mặc định `3001` |
| `HOST` | Không | Địa chỉ lắng nghe, mặc định `0.0.0.0` |
| `NODE_ENV` | Có trong môi trường triển khai | Chọn development/test/production |
| `JWT_SECRET` | Có | Khóa ký JWT, tối thiểu 32 ký tự |
| `CORS_ORIGINS` | Có trong production | Danh sách origin được phép, phân cách bằng dấu phẩy |
| `PGHOST` | Khi dùng PostgreSQL | Host PostgreSQL |
| `PGPORT` | Khi dùng PostgreSQL | Cổng PostgreSQL |
| `PGDATABASE` | Khi dùng PostgreSQL | Tên database |
| `PGUSER` | Khi dùng PostgreSQL | Tài khoản PostgreSQL |
| `PGPASSWORD` | Khi dùng PostgreSQL | Mật khẩu PostgreSQL |

## Kiểm tra và kiểm thử

Chạy từ thư mục gốc:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

Chạy unit test frontend:

```powershell
cd apps/web
npm.cmd run test:run
```

Kết quả hiện tại: 24 test frontend đã pass.

Chạy test API:

```powershell
cd apps/api
npm.cmd test
```

Kết quả hiện tại: 43 test API đã pass.

## Thông tin nhóm

| STT | Họ và tên | Vai trò | Tỷ lệ đóng góp |
|---:|---|---|---:|
| 1 | Lê Nguyễn Anh Trúc | Nhóm trưởng | 100% |
| 2 | Huỳnh Phương Uyên | Thành viên | 100% |
| 3 | Dương Bảo Duy | Thành viên | 100% |
| 4 | Phan Thanh Trúc | Thành viên | 98% |
| 5 | Võ Thị Trường Vy | Thành viên | 98% |
| 6 | Nguyễn Thị Thúy Hằng | Thành viên | 95% |

## Phân công công việc

### Lê Nguyễn Anh Trúc – Nhóm trưởng (100%)

- Phân tích yêu cầu tổng thể và thống nhất phạm vi chức năng.
- Xây dựng trang chủ với header, logo/tên website, thanh tìm kiếm, danh mục nổi bật và tin mới.
- Thiết lập quy ước cấu trúc thư mục, đặt tên component/API và quy trình Git/Pull Request.
- Theo dõi tiến độ, điều phối công việc, rà soát Pull Request và tích hợp module.
- Kiểm tra luồng tổng thể và tổng hợp lỗi tích hợp.

**Sản phẩm bàn giao:** Trang chủ, tài liệu kiến trúc và quy ước code, mã nguồn tích hợp, checklist nghiệm thu.

### Huỳnh Phương Uyên (100%)

- Xây dựng trang danh mục, danh mục con và trang danh sách tin theo danh mục/khu vực.
- Thiết kế thẻ tin với ảnh, tiêu đề, giá, địa điểm và thời gian đăng.
- Xây dựng tìm kiếm, lọc, sắp xếp và phân trang.
- Xử lý loading, không có kết quả và lỗi truy vấn.
- Viết test case và phối hợp kiểm tra tích hợp với trang chủ.

**Sản phẩm bàn giao:** Trang danh mục/danh sách tin, tìm kiếm/lọc/sắp xếp/phân trang, test case và minh chứng kiểm thử.

### Dương Bảo Duy (100%)

- Thiết kế ERD và cấu trúc cơ sở dữ liệu.
- Xây dựng bảng users, categories, listings, listing_images, favorites và reports.
- Xác định khóa chính, khóa ngoại, quan hệ dữ liệu và schema/migration.
- Xây dựng truy vấn, tạo/cập nhật/xóa tin và xử lý trạng thái duyệt.
- Thiết lập phân quyền và chức năng quản trị tin đăng.
- Thiết lập công cụ Unit Test, viết test dữ liệu/quyền/thành phần truy vấn và tổng hợp kết quả.

**Sản phẩm bàn giao:** ERD/schema, migration, nghiệp vụ quản trị/phân quyền, bộ Unit Test và báo cáo kiểm thử.

### Phan Thanh Trúc (98%)

- Xây dựng đăng ký, đăng nhập, đăng xuất và trang thông tin cá nhân.
- Xây dựng biểu mẫu đăng tin với tiêu đề, mô tả, giá, danh mục, địa điểm và hình ảnh.
- Xử lý upload ảnh và lưu tin đăng.
- Xây dựng quản lý tin cá nhân: xem, sửa, xóa và theo dõi trạng thái.
- Kiểm tra quyền sở hữu tin và viết test cho xác thực/đăng tin/cập nhật/xóa.
- Viết hướng dẫn thao tác cho người dùng.

**Sản phẩm bàn giao:** Tài khoản, đăng tin, quản lý tin cá nhân, test case và hướng dẫn sử dụng.

### Võ Thị Trường Vy (98%)

- Xây dựng trang chi tiết tin đăng.
- Hiển thị hình ảnh, tiêu đề, giá, mô tả, danh mục, địa điểm và thời gian đăng.
- Hiển thị thông tin người bán trong phạm vi được phép công khai.
- Xử lý tin không tồn tại, chờ duyệt, đã ẩn hoặc đã xóa.
- Xây dựng lưu/bỏ lưu tin yêu thích và liên hệ người bán.
- Bổ sung tin tương tự nếu có và viết tài liệu/tập test liên quan.

**Sản phẩm bàn giao:** Trang chi tiết, yêu thích/liên hệ, tài liệu thiết kế liên quan, test case và minh chứng.

### Nguyễn Thị Thúy Hằng (95%)

- Xây dựng và chuẩn hóa component giao diện dùng chung.
- Chuẩn hóa thẻ tin, nút, ô nhập, biểu mẫu, bộ lọc và thông báo.
- Thống nhất màu sắc, font chữ, khoảng cách và trạng thái hiển thị.
- Hoàn thiện responsive desktop, tablet và điện thoại.
- Chuẩn bị dữ liệu mẫu cho danh mục/tin đăng tại Đà Nẵng.
- Kiểm tra giao diện, tràn nội dung, tỷ lệ ảnh, kích thước nút và điều hướng.
- Viết checklist responsive.
- Biên soạn Release Notes.
- Viết hướng dẫn cài đặt, cấu hình môi trường, khởi tạo dữ liệu và chạy dự án.
- Tổng hợp thông tin đóng góp thực tế của các thành viên.

**Sản phẩm bàn giao:** Component dùng chung, giao diện responsive, dữ liệu mẫu, checklist, Release Notes và hướng dẫn chạy dự án.

## Phân công 4 hạng mục bài tập lớn

### Requirement & Design

- Lê Nguyễn Anh Trúc điều phối tổng thể.
- Huỳnh Phương Uyên mô tả danh mục và tìm kiếm.
- Võ Thị Trường Vy mô tả chi tiết tin và tương tác.
- Dương Bảo Duy thiết kế ERD.
- Nguyễn Thị Thúy Hằng chuẩn hóa UI.
- Các thành viên cung cấp luồng thuộc module của mình.

### Source Code

- Mỗi thành viên phát triển, kiểm tra và hoàn thiện module được giao.
- Lê Nguyễn Anh Trúc rà soát và tích hợp module.

### Unit Test

- Dương Bảo Duy thiết lập công cụ và tổng hợp kết quả.
- Mỗi thành viên viết test cho chức năng phụ trách.

### Release Notes

- Nguyễn Thị Thúy Hằng biên soạn.
- Các thành viên cung cấp thông tin chức năng và hướng dẫn chạy.
- Lê Nguyễn Anh Trúc rà soát bản cuối.

## Hạn chế và hướng phát triển

- Hoàn thiện nhà cung cấp email cho quên mật khẩu.
- Kết nối và kiểm chứng PostgreSQL bằng cấu hình riêng của từng môi trường.
- Bổ sung các nghiệp vụ như báo cáo vi phạm, chat, đánh giá người bán hoặc bản đồ nếu được triển khai trong giai đoạn tiếp theo.
- Tiếp tục bổ sung test tích hợp frontend-backend và test cấu hình database.

## Bản quyền và ghi nhận

DaNang Market là dự án học tập do nhóm sinh viên phát triển. Chợ Tốt là nguồn tham khảo về cách tổ chức giao diện và trải nghiệm người dùng. Dự án không tuyên bố liên kết với Chợ Tốt.
