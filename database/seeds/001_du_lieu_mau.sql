-- =============================================================================
-- DỮ LIỆU MẪU DANANG MARKET (Khu vực Đà Nẵng)
-- =============================================================================

-- Danh mục sản phẩm
INSERT INTO danh_muc (ten_danh_muc, duong_dan, mo_ta) VALUES
    ('Xe cộ', 'xe-co', 'Xe máy, xe đạp, xe điện tại Đà Nẵng'),
    ('Đồ điện tử', 'do-dien-tu', 'Điện thoại, laptop, máy tính bảng, linh kiện'),
    ('Đồ gia dụng', 'do-gia-dung', 'Tủ lạnh, máy giặt, quạt, nồi chiên, nội thất'),
    ('Thời trang', 'thoi-trang', 'Quần áo, giày dép, phụ kiện nam nữ'),
    ('Bất động sản', 'bat-dong-san', 'Phòng trọ, căn hộ, nhà ở khu vực Đà Nẵng'),
    ('Sách & Học tập', 'sach-hoc-tap', 'Giáo trình, sách tham khảo, dụng cụ học tập')
ON CONFLICT (duong_dan) DO NOTHING;

-- Người dùng mẫu (mật khẩu demo sẽ được API hash khi đăng ký; đây là dữ liệu mẫu tham chiếu)
INSERT INTO nguoi_dung (ho_ten, email, so_dien_thoai, mat_khau_bam, vai_tro) VALUES
    ('Quản trị viên DaNang Market', 'admin@danangmarket.local', '0905000000', 'demo_hash_admin', 'quan_tri_vien'),
    ('Nguyễn Văn A', 'vana@danangmarket.local', '0905111222', 'demo_hash_user1', 'nguoi_dung'),
    ('Trần Thị B', 'thib@danangmarket.local', '0905333444', 'demo_hash_user2', 'nguoi_dung'),
    ('Lê Văn C', 'vanc@danangmarket.local', NULL, 'demo_hash_user3', 'nguoi_dung')
ON CONFLICT (email) DO NOTHING;

-- Tin đăng mẫu tại các quận/huyện Đà Nẵng
INSERT INTO tin_dang (ma_nguoi_dang, ma_danh_muc, tieu_de, mo_ta, gia, khu_vuc, cong_khai_sdt, trang_thai)
SELECT u.ma_nguoi_dung, c.ma_danh_muc, 'Xe đạp thể thao cũ', 'Xe đạp thể thao khung nhôm, phanh đĩa, đi êm tại Hải Châu.', 1200000, 'Hải Châu, Đà Nẵng', FALSE, 'da_duyet'
FROM nguoi_dung u, danh_muc c
WHERE u.email = 'vana@danangmarket.local' AND c.duong_dan = 'xe-co';

INSERT INTO tin_dang (ma_nguoi_dang, ma_danh_muc, tieu_de, mo_ta, gia, khu_vuc, cong_khai_sdt, trang_thai)
SELECT u.ma_nguoi_dung, c.ma_danh_muc, 'Laptop văn phòng cũ', 'Laptop dùng ít, pin còn 90%, kèm sạc và túi chống sốc.', 8500000, 'Thanh Khê, Đà Nẵng', TRUE, 'da_duyet'
FROM nguoi_dung u, danh_muc c
WHERE u.email = 'thib@danangmarket.local' AND c.duong_dan = 'do-dien-tu';

INSERT INTO tin_dang (ma_nguoi_dang, ma_danh_muc, tieu_de, mo_ta, gia, khu_vuc, cong_khai_sdt, trang_thai)
SELECT u.ma_nguoi_dung, c.ma_danh_muc, 'Nồi chiên không dầu (chờ duyệt)', 'Nồi chiên không dầu 3.5L, hoạt động tốt, đang chờ quản trị viên duyệt.', 500000, 'Sơn Trà, Đà Nẵng', FALSE, 'cho_duyet'
FROM nguoi_dung u, danh_muc c
WHERE u.email = 'vanc@danangmarket.local' AND c.duong_dan = 'do-gia-dung';
