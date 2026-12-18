-- Bổ sung mã người dùng dạng chuỗi để tương thích với API hiện tại.
-- Giữ nguyên ma_nguoi_dung SERIAL PRIMARY KEY và các khóa ngoại.

ALTER TABLE nguoi_dung
ADD COLUMN IF NOT EXISTS ma_nguoi_dung_code VARCHAR(50);

-- Đảm bảo mã người dùng dạng chuỗi không bị trùng.
CREATE UNIQUE INDEX IF NOT EXISTS idx_nguoi_dung_code
ON nguoi_dung(ma_nguoi_dung_code)
WHERE ma_nguoi_dung_code IS NOT NULL;