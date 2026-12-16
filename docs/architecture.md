# Kiến trúc dự án (bản khởi tạo)

DaNang Market được tổ chức theo hướng monorepo và modular monolith:

- `apps/web`: giao diện React + TypeScript + Vite.
- `apps/api`: REST API Node.js + Express + TypeScript.
- PostgreSQL là cơ sở dữ liệu đã được nhóm chọn; kết nối, schema, ORM và công cụ migration chưa được triển khai, cần thống nhất riêng.

## Quy ước tích hợp

- API dùng tiền tố `/api`.
- Frontend phát triển cục bộ proxy `/api` đến `http://localhost:3001`.
- Endpoint kiểm tra ban đầu: `GET /api/health`.
- Trước khi phát triển nghiệp vụ, nhóm cần thống nhất DTO, xác thực, phân trang, định dạng lỗi và lưu trữ ảnh.

Đây là nền tảng khởi tạo, không đại diện cho các module nghiệp vụ đã hoàn thành.
