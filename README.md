# DaNang Market

![Trạng thái dự án](https://img.shields.io/badge/tr%E1%BA%A1ng%20th%C3%A1i-kh%E1%BB%9Fi%20t%E1%BA%A1o-orange)
![React](https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4.4-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178C6?logo=typescript&logoColor=white)

**DaNang Market** là nền tảng rao vặt trực tuyến hướng đến người mua và người bán tại thành phố Đà Nẵng. Repository hiện ở giai đoạn khởi tạo: đã có khung giao diện trang chủ và API kiểm tra sức khỏe; các nghiệp vụ mua bán chưa được triển khai.

## Mục lục

- [Giới thiệu](#giới-thiệu)
- [Mục tiêu](#mục-tiêu)
- [Đối tượng và vai trò](#đối-tượng-và-vai-trò)
- [Trạng thái chức năng](#trạng-thái-chức-năng)
- [Công nghệ](#công-nghệ)
- [Cấu trúc repository](#cấu-trúc-repository)
- [Yêu cầu môi trường](#yêu-cầu-môi-trường)
- [Cài đặt và chạy](#cài-đặt-và-chạy)
- [Biến môi trường](#biến-môi-trường)
- [Hướng dẫn sử dụng](#hướng-dẫn-sử-dụng)
- [Kiểm tra và kiểm thử](#kiểm-tra-và-kiểm-thử)
- [Quy trình Git và Pull Request](#quy-trình-git-và-pull-request)
- [Thành viên nhóm](#thành-viên-nhóm)
- [Hướng phát triển](#hướng-phát-triển)
- [Bản quyền và ghi nhận](#bản-quyền-và-ghi-nhận)

## Giới thiệu

DaNang Market hướng tới việc kết nối người mua và người bán trong phạm vi Đà Nẵng, hỗ trợ đăng tin, khám phá sản phẩm, tìm kiếm thông tin và liên hệ người bán. Đối tượng dự kiến gồm khách truy cập, người dùng đăng tin và quản trị viên. Mục tiêu là tổ chức thông tin rao vặt địa phương theo cách dễ tiếp cận và thuận tiện sử dụng.

Hiện tại, repository mới có giao diện khởi tạo và endpoint kiểm tra API. Phần giới thiệu sản phẩm mô tả định hướng, không phải các nghiệp vụ đã hoàn thành.

## Mục tiêu

- Xây dựng nền tảng rao vặt trực tuyến phục vụ khu vực Đà Nẵng.
- Hỗ trợ đăng tin, tìm kiếm, lọc và xem chi tiết tin đăng.
- Hướng tới quản lý tài khoản và tin đăng cá nhân.
- Hướng tới chức năng quản trị, kiểm duyệt và xử lý báo cáo.
- Thực hành quy trình phân tích, thiết kế, phát triển, review và kiểm thử phần mềm theo nhóm.

## Đối tượng và vai trò

| Vai trò | Trạng thái hiện tại |
|---|---|
| Khách truy cập | Có thể xem trang chủ khởi tạo. Danh mục và tin đăng thật chưa có. |
| Người dùng đã đăng ký | Đăng ký, đăng nhập và quản lý tài khoản chưa được triển khai. |
| Người đăng tin | Tạo, sửa, xóa và quản lý tin chưa được triển khai. |
| Quản trị viên | Quản lý người dùng, danh mục và kiểm duyệt chưa được triển khai. |

## Trạng thái chức năng

### Đã triển khai

- Trang chủ responsive, hỗ trợ bố cục trên desktop, tablet và mobile.
- Các component giao diện dùng chung: Button, Input, ListingCard, FilterBar và Notification.
- Chuẩn hóa màu sắc, kiểu chữ, khoảng cách, trạng thái hover, focus và disabled.
- Hiển thị danh mục và tin đăng bằng dữ liệu mẫu (mock data).
- Hỗ trợ tìm kiếm tin đăng theo từ khóa và lọc theo danh mục trên giao diện.
- Hiển thị thông báo khi không tìm thấy tin đăng phù hợp.
- Có placeholder khi tin đăng chưa có hình ảnh.
- Hiển thị trạng thái kết nối API trên trang chủ.
- API có endpoint `GET /api/health`.
- Vite proxy các request `/api` đến API cục bộ.
- Module danh mục và danh sách tin (nhánh `uyen`): trang danh mục, danh mục con, danh sách tin theo danh mục/khu vực, thẻ tin đầy đủ (ảnh, tiêu đề, giá, địa điểm, thời gian đăng).
- Tìm kiếm theo từ khóa; lọc theo danh mục, khu vực, khoảng giá; sắp xếp theo giá tăng/giảm hoặc thời gian đăng; phân trang.
- Xử lý trạng thái: đang tải, không có kết quả, lỗi truy vấn, danh mục không tồn tại.
- Bộ Unit Test tự động (Vitest) cho các hàm logic: format tiền/ngày, validate khoảng giá, truyền điều kiện tìm kiếm, phân trang.
### Chưa triển khai

- Đăng ký, đăng nhập, đăng xuất và phân quyền.
- Tạo, cập nhật, xóa, tải ảnh hoặc kiểm duyệt tin đăng.
- Yêu thích, liên hệ người bán và báo cáo vi phạm.
- Kết nối PostgreSQL, schema, migration và seed.

Các nút đăng nhập/đăng tin hiện bị vô hiệu hóa có chủ đích; chúng chưa dẫn đến route chưa tồn tại.

## Công nghệ

Phiên bản thư viện dưới đây được xác minh từ manifest và lockfile hiện tại.

| Thành phần | Công nghệ | Phiên bản | Vai trò |
|---|---|---:|---|
| Frontend | React | 19.3.1 | Xây dựng giao diện |
| Công cụ frontend | Vite | 8.4.4 | Dev server và build |
| Ngôn ngữ | TypeScript | 7.0.2 | Kiểu tĩnh cho frontend và API |
| Backend | Node.js | 24.20.0 (được ghim trong `.nvmrc`) | Runtime API |
| HTTP framework | Express | 5.3.0 | Endpoint REST ban đầu |
| Cấu hình môi trường | dotenv | 16.6.1 | Đọc biến môi trường cho API |
| Package manager | npm | 11.19.0 | Workspaces và lockfile |
| Lint | oxlint | 1.98.0 | Kiểm tra mã nguồn |
| Cơ sở dữ liệu dự kiến | PostgreSQL | Chưa chốt phiên bản/cấu hình | Chưa kết nối trong scaffold |

## Cấu trúc repository

```text
cnpm_Nhom5_cuoiky/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── listings/
│   │   │   │   └── store.ts
│   │   │   └── server.ts
│   │   ├── .env.example
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/
│       ├── src/
│       │   ├── components/
│       │   │   ├── BrandLogo.tsx
│       │   │   ├── Button.tsx
│       │   │   ├── FilterBar.tsx
│       │   │   ├── Input.tsx
│       │   │   ├── ListingCard.tsx
│       │   │   ├── Notification.tsx
│       │   │   ├── SiteFooter.tsx
│       │   │   ├── SiteHeader.tsx
│       │   │   └── shared.css
│       │   ├── features/
│       │   │   ├── account/
│       │   │   ├── browse/
│       │   │   │   ├── BrowsePage.tsx
│       │   │   │   ├── browse.css
│       │   │   │   ├── browseUtils.ts
│       │   │   │   └── browseUtils.test.ts
│       │   │   ├── home/
│       │   │   │   ├── HomePage.tsx
│       │   │   │   └── home.css
│       │   │   └── listing/
│       │   ├── services/
│       │   │   ├── api.ts
│       │   │   └── listing-link.ts
│       │   ├── App.tsx
│       │   ├── index.css
│       │   └── main.tsx
│       ├── .gitignore
│       ├── .oxlintrc.json
│       ├── index.html
│       ├── package.json
│       ├── tsconfig.json
│       ├── tsconfig.app.json
│       ├── tsconfig.node.json
│       ├── vite.config.ts
│       └── vitest.config.ts
├── database/
│   └── README.md
├── docs/
│   ├── architecture.md
│   ├── huong-dan-module-uyen.md
│   ├── kiem-thu-phan-uyen.md
│   ├── kiem-thu-uyen-evidence/
│   │   ├── 01-danh-muc-desktop.png
│   │   ├── 02-danh-sach-desktop.png
│   │   ├── 03-khong-co-ket-qua.png
│   │   ├── 04-danh-muc-khong-hop-le.png
│   │   └── 05-danh-sach-mobile.png
│   ├── release-notes.md
│   └── ui-testing-checklist.md
├── .gitignore
├── .nvmrc
├── package.json
├── package-lock.json
└── README.md
```

- `apps/web`: ứng dụng React, component dùng chung, trang chủ và client gọi API.
- `apps/api`: Express API và cấu hình TypeScript phía server.
- `database/`: ghi nhận trạng thái và các quyết định database còn chờ nhóm thống nhất.
- `docs/architecture.md`: kiến trúc và quy ước tích hợp ban đầu.
- `package.json`: npm workspaces và các lệnh chạy chung.

## Yêu cầu môi trường

- Windows, macOS hoặc Linux có thể dùng nếu cài được runtime tương thích; hiện việc kiểm tra thực tế được thực hiện trên Windows.
- Node.js `>=22.18.0`; phiên bản khuyến nghị/được ghim là `24.20.0`.
- npm `11.19.0` và Git.
- Visual Studio Code được khuyến nghị, không bắt buộc.
- PostgreSQL chưa cần để chạy scaffold hiện tại; cần khi nhóm triển khai tích hợp dữ liệu.

## Cài đặt và chạy

Clone nhánh khởi tạo (khi nhánh này đã được push):

```bash
git clone --branch feature/project-bootstrap https://github.com/lenguyenanhtruc01-sys/cnpm_Nhom5_cuoiky.git
cd cnpm_Nhom5_cuoiky
npm ci
```

Sau khi clone hoặc chuyển sang nhánh có scaffold:

1. Tạo file cấu hình API từ mẫu.

   PowerShell:

   ```powershell
   Copy-Item apps/api/.env.example apps/api/.env
   ```

   macOS/Linux:

   ```bash
   cp apps/api/.env.example apps/api/.env
   ```

2. Khởi động frontend và API cùng lúc:

   ```bash
   npm.cmd run dev
   ```

3. Mở `http://localhost:5173`. API chạy tại `http://localhost:3001`; Vite chuyển tiếp `/api` đến API.

Nếu cổng 5173 đang được sử dụng, Vite có thể chọn cổng khác và in địa chỉ trong terminal. Hiện không cần cấu hình database để chạy trang chủ và endpoint health.

## Biến môi trường

Mẫu cấu hình ở [`apps/api/.env.example`](./apps/api/.env.example). Không commit file `.env`.

| Tên biến | Bắt buộc | Giá trị mặc định | Ý nghĩa |
|---|---|---|---|
| `PORT` | Không | `3001` | Cổng API; chỉ dùng số nguyên từ 1 đến 65535. |

Không có thông tin bí mật trong file mẫu. Chưa có biến kết nối PostgreSQL vì API chưa kết nối cơ sở dữ liệu.

## Hướng dẫn sử dụng

- **Khách truy cập:** xem trang chủ và theo các liên kết đến khu vực danh mục/tin đăng trong trang. Các khu vực hiện hiển thị trạng thái chờ dữ liệu.
- **Người dùng/người đăng tin:** các chức năng tài khoản và đăng tin chưa có; nút liên quan đang vô hiệu hóa.
- **Quản trị viên:** chưa có giao diện hoặc API quản trị.
- **Kiểm tra API:** gọi `GET http://localhost:3001/api/health`; khi hoạt động, API trả JSON có `status: "ok"`.

## Kiểm tra và kiểm thử

Các lệnh đã được khai báo:

```bash
npm run lint
npm run typecheck
npm run build
```

### Unit Test tự động (module Uyên)

Đã cấu hình **Vitest** cho phần web. Chạy test tại thư mục `apps/web`:

```bash
cd apps/web
npm run test:run
```

Hiện có **24 test** trong `src/features/browse/browseUtils.test.ts`, kiểm tra các hàm logic:

- `formatMoney`, `formatDate` — định dạng tiền và thời gian đăng.
- `validatePriceRange` — kiểm tra khoảng giá hợp lệ (âm, min > max, không phải số).
- `buildQueryParams` — truyền điều kiện tìm kiếm từ trang chủ sang trang danh sách.
- `computePagination` — tính dãy số trang phân trang.

Kết quả mong đợi: `Test Files 1 passed (1)`, `Tests 24 passed (24)`.

Có thể kiểm tra endpoint khi dev server đang chạy:

```bash
curl http://localhost:3001/api/health
```

### Kiểm thử giao diện thủ công

Đã kiểm tra trang chủ trên Google Chrome:

| Thiết bị | Kích thước | Kết quả |
|---|---|---|
| Mobile | 377 × 812 | PASS |
| Tablet | 768 × 1024 | PASS |
| Desktop | 1440 × 900 | PASS |

Các trường hợp đã kiểm tra:
- Tìm kiếm bằng từ khóa Python.
- Lọc theo danh mục Gia dụng.
- Kết hợp tìm kiếm và lọc danh mục.
- Hiển thị thông báo khi không có kết quả.
- Kiểm tra bố cục danh sách tin đăng.

Chi tiết xem tại `docs/ui-testing-checklist.md`.

Lưu ý: Đây là kiểm thử thủ công trên trang chủ, chưa phải kiểm thử toàn bộ hệ thống.

## Quy trình Git và Pull Request

`main` là nhánh ổn định. Tạo branch theo từng công việc, không push trực tiếp vào `main`:

```bash
git switch -c feature/homepage
git add .
git commit -m "feat: add homepage section"
git push -u origin feature/homepage
```

Sau khi push, tạo Pull Request vào `main`, mô tả thay đổi và cách kiểm tra, nhờ thành viên review, xử lý góp ý rồi mới merge.

Quy tắc branch đề xuất:

- `feature/homepage`
- `feature/search-category`
- `feature/listing-detail`
- `feature/auth-posting`
- `feature/database-admin`
- `feature/ui-responsive`
- `fix/ten-loi`
- `docs/update-readme`

Không đưa `.env`, mật khẩu, token hoặc khóa API vào commit.

## Thành viên nhóm
| STT | Thành viên | Nhiệm vụ | % đóng góp |
|---:|---|---|---:|
| 1 | Trúc | Nhóm trưởng, trang chủ, rà soát và tích hợp mã nguồn | 16,67% |
| 2 | Uyên | Danh mục, danh sách tin, tìm kiếm/lọc/sắp xếp/phân trang; test case và minh chứng kiểm thử; Unit Test (Vitest) | 16,67% |
| 3 | Trường Vy | Chi tiết tin đăng, yêu thích và liên hệ | 16,67% |
| 4 | Túc | Tài khoản, đăng tin và quản lý tin cá nhân | 16,67% |
| 5 | Bảo Duy | Cơ sở dữ liệu, nghiệp vụ quản trị và Unit Test | 16,67% |
| 6 | Hằng | Giao diện dùng chung, responsive và tài liệu | 16,67% |

Phân công mô tả phạm vi nhóm; trạng thái từng module được cập nhật riêng khi có triển khai.

### Chi tiết đóng góp của Uyên

- **Chức năng**: trang danh mục & danh mục con; trang danh sách tin theo danh mục/khu vực; tìm kiếm theo từ khóa; lọc theo danh mục, khu vực, khoảng giá; sắp xếp theo giá tăng/giảm hoặc thời gian đăng; phân trang.
- **Xử lý trạng thái**: đang tải, không có kết quả, lỗi truy vấn, danh mục không tồn tại.
- **Kiểm thử**: 21 test case thủ công (`docs/kiem-thu-phan-uyen.md`) + 5 ảnh minh chứng (`docs/kiem-thu-uyen-evidence/`); bộ **24 Unit Test tự động** bằng Vitest (`src/features/browse/browseUtils.test.ts`).
- **Tài liệu**: `docs/huong-dan-module-uyen.md` (hướng dẫn tích hợp module).
- **Phối hợp**: truyền điều kiện tìm kiếm từ trang chủ sang trang danh sách (`buildQueryParams` — đã có Unit Test).

Phân công mô tả phạm vi nhóm; trạng thái từng module được cập nhật riêng khi có triển khai.

## Hướng phát triển

Các hạng mục dự kiến, chưa triển khai:

- Trang chi tiết tin đăng.
- Tài khoản, đăng tin, quản lý tin cá nhân và kiểm duyệt.
- PostgreSQL, schema/migration và hợp đồng API.
- Yêu thích, liên hệ người bán và báo cáo tin.
- Chat, thông báo, đánh giá người bán và bản đồ vị trí.
- Tối ưu trải nghiệm trên thiết bị di động.

## Bản quyền và ghi nhận

DaNang Market là dự án học tập do nhóm sinh viên tự phân tích, thiết kế và phát triển. Chợ Tốt ([chotot.com](https://www.chotot.com/mua-ban-da-nang)) chỉ là nguồn tham khảo về cách tổ chức giao diện và trải nghiệm người dùng. Dự án không tuyên bố liên kết với Chợ Tốt và không sao chép mã nguồn, thương hiệu, hình ảnh hoặc nội dung được bảo hộ của website tham khảo.
