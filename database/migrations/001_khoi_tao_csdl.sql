-- =============================================================================
-- CƠ SỞ DỮ LIỆU DANANG MARKET (PostgreSQL)
-- Quy ước đặt tên: Tiếng Việt không dấu (snake_case) để dễ truy vấn trên PostgreSQL
-- =============================================================================

-- 1. Bảng người dùng (tương ứng users)
CREATE TABLE IF NOT EXISTS nguoi_dung (
    ma_nguoi_dung       SERIAL PRIMARY KEY,
    ho_ten              VARCHAR(100) NOT NULL,
    email               VARCHAR(150) NOT NULL UNIQUE,
    so_dien_thoai       VARCHAR(20),
    mat_khau_bam        TEXT NOT NULL,
    vai_tro             VARCHAR(20) NOT NULL DEFAULT 'nguoi_dung'
                        CHECK (vai_tro IN ('nguoi_dung', 'quan_tri_vien')),
    trang_thai          VARCHAR(20) NOT NULL DEFAULT 'hoat_dong'
                        CHECK (trang_thai IN ('hoat_dong', 'bi_khoa')),
    ngay_tao            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ngay_cap_nhat       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Bảng danh mục (tương ứng categories)
CREATE TABLE IF NOT EXISTS danh_muc (
    ma_danh_muc         SERIAL PRIMARY KEY,
    ten_danh_muc        VARCHAR(100) NOT NULL UNIQUE,
    duong_dan           VARCHAR(120) NOT NULL UNIQUE,
    mo_ta               TEXT,
    ngay_tao            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Bảng tin đăng (tương ứng listings)
-- Trạng thái tiếng Việt: cho_duyet | da_duyet | tu_choi | da_an | da_xoa
CREATE TABLE IF NOT EXISTS tin_dang (
    ma_tin_dang         SERIAL PRIMARY KEY,
    ma_nguoi_dang       INTEGER NOT NULL REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE,
    ma_danh_muc         INTEGER NOT NULL REFERENCES danh_muc(ma_danh_muc) ON DELETE RESTRICT,
    tieu_de             VARCHAR(150) NOT NULL,
    mo_ta               TEXT NOT NULL,
    gia                 NUMERIC(14, 0) NOT NULL CHECK (gia >= 0),
    khu_vuc             VARCHAR(120) NOT NULL,
    cong_khai_sdt       BOOLEAN NOT NULL DEFAULT TRUE,
    trang_thai          VARCHAR(20) NOT NULL DEFAULT 'cho_duyet'
                        CHECK (trang_thai IN ('cho_duyet', 'da_duyet', 'tu_choi', 'da_an', 'da_xoa')),
    ly_do_tu_choi       TEXT,
    ngay_tao            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ngay_cap_nhat       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tin_dang_trang_thai ON tin_dang(trang_thai);
CREATE INDEX IF NOT EXISTS idx_tin_dang_danh_muc ON tin_dang(ma_danh_muc);
CREATE INDEX IF NOT EXISTS idx_tin_dang_nguoi_dang ON tin_dang(ma_nguoi_dang);
CREATE INDEX IF NOT EXISTS idx_tin_dang_khu_vuc ON tin_dang(khu_vuc);

-- 4. Bảng hình ảnh tin đăng (tương ứng listing_images)
CREATE TABLE IF NOT EXISTS hinh_anh_tin_dang (
    ma_hinh_anh         SERIAL PRIMARY KEY,
    ma_tin_dang         INTEGER NOT NULL REFERENCES tin_dang(ma_tin_dang) ON DELETE CASCADE,
    duong_dan_anh       TEXT NOT NULL,
    thu_tu              INTEGER NOT NULL DEFAULT 0,
    ngay_tao            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hinh_anh_tin_dang ON hinh_anh_tin_dang(ma_tin_dang);

-- 5. Bảng tin yêu thích (tương ứng favorites)
CREATE TABLE IF NOT EXISTS tin_yeu_thich (
    ma_nguoi_dung       INTEGER NOT NULL REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE,
    ma_tin_dang         INTEGER NOT NULL REFERENCES tin_dang(ma_tin_dang) ON DELETE CASCADE,
    ngay_luu            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (ma_nguoi_dung, ma_tin_dang)
);

-- 6. Bảng liên hệ người bán
CREATE TABLE IF NOT EXISTS lien_he_tin_dang (
    ma_lien_he          SERIAL PRIMARY KEY,
    ma_tin_dang         INTEGER NOT NULL REFERENCES tin_dang(ma_tin_dang) ON DELETE CASCADE,
    ten_nguoi_gui       VARCHAR(100) NOT NULL,
    so_dien_thoai       VARCHAR(20) NOT NULL,
    noi_dung            TEXT NOT NULL,
    ngay_gui            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Bảng báo cáo tin đăng (tương ứng reports)
CREATE TABLE IF NOT EXISTS bao_cao_tin_dang (
    ma_bao_cao          SERIAL PRIMARY KEY,
    ma_tin_dang         INTEGER NOT NULL REFERENCES tin_dang(ma_tin_dang) ON DELETE CASCADE,
    ma_nguoi_bao_cao    INTEGER REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE SET NULL,
    ly_do               TEXT NOT NULL,
    trang_thai          VARCHAR(20) NOT NULL DEFAULT 'cho_xu_ly'
                        CHECK (trang_thai IN ('cho_xu_ly', 'da_xu_ly', 'bo_qua')),
    ghi_chu_quan_tri    TEXT,
    ngay_tao            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ngay_xu_ly          TIMESTAMPTZ
);
