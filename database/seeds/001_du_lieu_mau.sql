-- =============================================================================
-- DỮ LIỆU MẪU DANANG MARKET (Khu vực Đà Nẵng - Đầy đủ 6 danh mục & 7 quận/huyện)
-- =============================================================================

-- 1. Danh mục sản phẩm
INSERT INTO danh_muc (ten_danh_muc, duong_dan, mo_ta) VALUES
    ('Xe cộ', 'xe-co', 'Xe máy, xe đạp, xe điện tại Đà Nẵng'),
    ('Đồ điện tử', 'do-dien-tu', 'Điện thoại, laptop, máy tính bảng, linh kiện'),
    ('Đồ gia dụng', 'do-gia-dung', 'Tủ lạnh, máy giặt, quạt, nồi chiên, nội thất'),
    ('Thời trang', 'thoi-trang', 'Quần áo, giày dép, phụ kiện nam nữ'),
    ('Bất động sản', 'bat-dong-san', 'Phòng trọ, căn hộ, nhà ở khu vực Đà Nẵng'),
    ('Sách & Học tập', 'sach-hoc-tap', 'Giáo trình, sách tham khảo, dụng cụ học tập')
ON CONFLICT (duong_dan) DO NOTHING;

-- 2. Người dùng mẫu (bao gồm mã định danh khớp với store)
INSERT INTO nguoi_dung (ho_ten, email, so_dien_thoai, mat_khau_bam, vai_tro, ma_nguoi_dung_code) VALUES
    ('Quản trị viên DaNang Market', 'cnpm.admin', '0905000000', 'demo_hash_admin', 'quan_tri_vien', 'admin1'),
    ('Nguyễn Văn A', 'vana@danangmarket.local', '0905111222', 'demo_hash_user1', 'nguoi_dung', 'u1'),
    ('Trần Thị B', 'thib@danangmarket.local', '0905333444', 'demo_hash_user2', 'nguoi_dung', 'u2'),
    ('Lê Văn C', 'vanc@danangmarket.local', '0905666777', 'demo_hash_user3', 'nguoi_dung', 'u3')
ON CONFLICT (email) DO NOTHING;

-- 3. Tin đăng mẫu & Hình ảnh minh họa (30 tin đăng khu vực Đà Nẵng)
WITH du_lieu_tin (email_nguoi_dang, slug_danh_muc, tieu_de, mo_ta, gia, khu_vuc, cong_khai_sdt, trang_thai, ngay_tao, anh_url) AS (
    VALUES
        ('vana@danangmarket.local', 'xe-co', 'Honda Vision 2022 trắng chính chủ biển 43', 'Xe nữ đi giữ kỹ, bảo dưỡng định kỳ tại hãng, odo 14.000km, xem xe tại Hải Châu.', 26500000, 'Hải Châu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T14:20:00Z'::timestamptz, 'https://picsum.photos/seed/dn-vision-2022/800/600'),
        ('thib@danangmarket.local', 'do-dien-tu', 'iPhone 14 Pro 128GB tím quốc tế zin áp', 'Pin 88%, ngoại hình đẹp không cấn móp, full chức năng, bao test 7 ngày tại Thanh Khê.', 13900000, 'Thanh Khê, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T11:10:00Z'::timestamptz, 'https://picsum.photos/seed/dn-iphone14pro/800/600'),
        ('vanc@danangmarket.local', 'bat-dong-san', 'Phòng trọ mới xây gần biển Mỹ Khê có gác lửng', 'Phòng 28m2 sạch sẽ, điều hòa, nóng lạnh, máy giặt chung, giờ giấc tự do tại Sơn Trà.', 3200000, 'Sơn Trà, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T09:45:00Z'::timestamptz, 'https://picsum.photos/seed/dn-phongtro-sontra/800/600'),
        ('vana@danangmarket.local', 'do-dien-tu', 'MacBook Air M1 256GB Space Gray chính hãng', 'Máy ít dùng, pin 94%, kèm sạc zin và túi chống sốc, ưu tiên sinh viên ĐH Bách Khoa.', 12800000, 'Liên Chiểu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T08:15:00Z'::timestamptz, 'https://picsum.photos/seed/dn-macbook-m1/800/600'),
        ('thib@danangmarket.local', 'do-gia-dung', 'Tủ lạnh Toshiba Inverter 180L chạy êm tiết kiệm điện', 'Chuyển phòng trọ cần nhượng lại tủ lạnh còn mới 90%, làm lạnh nhanh tại Ngũ Hành Sơn.', 2400000, 'Ngũ Hành Sơn, Đà Nẵng', TRUE, 'da_duyet', '2026-12-17T19:30:00Z'::timestamptz, 'https://picsum.photos/seed/dn-tulanh-nhs/800/600'),
        ('vanc@danangmarket.local', 'sach-hoc-tap', 'Combo 5 giáo trình Công nghệ phần mềm & Cấu trúc dữ liệu', 'Sách sạch đẹp không ghi chú nhiều, phù hợp sinh viên CNTT khu vực Hòa Khánh.', 160000, 'Liên Chiểu, Đà Nẵng', FALSE, 'da_duyet', '2026-12-17T16:40:00Z'::timestamptz, 'https://picsum.photos/seed/dn-sach-cntt/800/600'),
        ('vana@danangmarket.local', 'thoi-trang', 'Áo khoác gió Uniqlo chính hãng size M màu xanh rêu', 'Mặc đúng 2 lần, chống nước nhẹ, phù hợp thời tiết Đà Nẵng cuối năm.', 380000, 'Hải Châu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-17T15:05:00Z'::timestamptz, 'https://picsum.photos/seed/dn-ao-uniqlo/800/600'),
        ('thib@danangmarket.local', 'bat-dong-san', 'Căn hộ mini full nội thất gần cầu Trần Thị Lý', 'Diện tích 35m2, ban công thoáng mát, thang máy, khóa vân tay an ninh.', 4500000, 'Ngũ Hành Sơn, Đà Nẵng', TRUE, 'da_duyet', '2026-12-17T11:20:00Z'::timestamptz, 'https://picsum.photos/seed/dn-canho-nhs/800/600'),
        ('vanc@danangmarket.local', 'do-gia-dung', 'Máy giặt Electrolux cửa ngang 8kg còn bảo hành', 'Giặt êm, không rung lắc, có thể qua xem và test trực tiếp tại Cẩm Lệ.', 3700000, 'Cẩm Lệ, Đà Nẵng', TRUE, 'da_duyet', '2026-12-17T09:00:00Z'::timestamptz, 'https://picsum.photos/seed/dn-maygiat-cl/800/600'),
        ('vana@danangmarket.local', 'xe-co', 'Yamaha Exciter 150 đời 2021 xanh GP', 'Máy zin nguyên bản, thay nhớt đều đặn, sang tên nhanh gọn tại Đà Nẵng.', 23800000, 'Cẩm Lệ, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T20:15:00Z'::timestamptz, 'https://picsum.photos/seed/dn-exciter-150/800/600'),
        ('thib@danangmarket.local', 'do-dien-tu', 'Màn hình Dell UltraSharp 24 inch FHD IPS', 'Không điểm chết, màu chuẩn cho dân code và thiết kế, kèm cáp HDMI zin.', 2850000, 'Hải Châu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T17:45:00Z'::timestamptz, 'https://picsum.photos/seed/dn-dell-monitor/800/600'),
        ('vanc@danangmarket.local', 'sach-hoc-tap', 'Máy tính khoa học Casio fx-580VN X chính hãng', 'Còn tem chống giả, bấm nhạy, cần pass lại sau khi thi xong.', 420000, 'Thanh Khê, Đà Nẵng', FALSE, 'da_duyet', '2026-12-16T14:30:00Z'::timestamptz, 'https://picsum.photos/seed/dn-casio-580/800/600'),
        ('vana@danangmarket.local', 'thoi-trang', 'Giày Nike Air Force 1 trắng size 41 còn hộp', 'Đi vài lần, đế còn mới nguyên, bao check trực tiếp tại Sơn Trà.', 950000, 'Sơn Trà, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T10:20:00Z'::timestamptz, 'https://picsum.photos/seed/dn-nike-af1/800/600'),
        ('thib@danangmarket.local', 'bat-dong-san', 'Đất nền mặt tiền đường nhựa 5m5 xã Hòa Tiến', 'Diện tích 100m2 (5x20), sổ đỏ chính chủ, khu dân cư đông đúc Hòa Vang.', 1150000000, 'Hòa Vang, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T08:50:00Z'::timestamptz, 'https://picsum.photos/seed/dn-dat-hoavang/800/600'),
        ('vanc@danangmarket.local', 'do-gia-dung', 'Bàn làm việc gỗ thông 1m2 kèm ghế xoay văn phòng', 'Cả bộ còn chắc chắn, phù hợp làm việc tại nhà hoặc góc học tập.', 890000, 'Hòa Vang, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T07:30:00Z'::timestamptz, 'https://picsum.photos/seed/dn-ban-lam-viec/800/600'),
        ('vana@danangmarket.local', 'do-dien-tu', 'iPad Air 5 M1 64GB WiFi xanh dương đẹp 99%', 'Máy dùng kỹ, kèm bao da và bút cảm ứng, pin còn 95%, test thoải mái tại Hải Châu.', 10900000, 'Hải Châu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T17:10:00Z'::timestamptz, 'https://picsum.photos/seed/dn-ipad-air5/800/600'),
        ('thib@danangmarket.local', 'do-dien-tu', 'Tai nghe Sony WH-1000XM4 chống ồn chủ động', 'Fullbox hộp đựng và dây cáp, đệm tai êm chưa bong tróc, nghe nhạc cực hay.', 3450000, 'Sơn Trà, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T15:50:00Z'::timestamptz, 'https://picsum.photos/seed/dn-sony-xm4/800/600'),
        ('vanc@danangmarket.local', 'xe-co', 'Honda SH Mode 2023 xám xi măng odo 6.000km', 'Xe chính chủ biển 43, dán keo nguyên chiếc từ lúc mới mua, xem xe tại Thanh Khê.', 53500000, 'Thanh Khê, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T13:30:00Z'::timestamptz, 'https://picsum.photos/seed/dn-shmode-2023/800/600'),
        ('vana@danangmarket.local', 'xe-co', 'Xe đạp địa hình Giant ATX 660 khung nhôm', 'Bộ đề Shimano 21 tốc độ mượt mà, phù hợp tập thể dục ven biển Mỹ Khê.', 4200000, 'Ngũ Hành Sơn, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T12:00:00Z'::timestamptz, 'https://picsum.photos/seed/dn-giant-atx/800/600'),
        ('thib@danangmarket.local', 'do-gia-dung', 'Ghế công thái học Sihoo M18 màu đen còn mới', 'Tựa đầu và lưng lưới thoáng mát, ngả lưng tốt cho dân IT làm việc tại nhà.', 1950000, 'Hải Châu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-18T10:30:00Z'::timestamptz, 'https://picsum.photos/seed/dn-sihoo-m18/800/600'),
        ('vanc@danangmarket.local', 'do-gia-dung', 'Nồi cơm điện tử Toshiba 1.8L nấu cơm ngon', 'Lòng nồi dày không trầy chống dính, hẹn giờ nấu tiện lợi.', 780000, 'Liên Chiểu, Đà Nẵng', FALSE, 'da_duyet', '2026-12-17T21:00:00Z'::timestamptz, 'https://picsum.photos/seed/dn-rice-cooker/800/600'),
        ('vana@danangmarket.local', 'thoi-trang', 'Áo sơ mi linen nam trắng form rộng size L', 'Vải mát, mặc 1 lần đi chụp ảnh, giặt sạch sẽ thơm tho.', 210000, 'Thanh Khê, Đà Nẵng', TRUE, 'da_duyet', '2026-12-17T18:10:00Z'::timestamptz, 'https://picsum.photos/seed/dn-shirt-linen/800/600'),
        ('thib@danangmarket.local', 'thoi-trang', 'Balo laptop Herschel 15.6 inch chống sốc', 'Dây kéo mượt, ngăn chống sốc dày dặn, màu xanh navy sạch sẽ.', 650000, 'Liên Chiểu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-17T14:25:00Z'::timestamptz, 'https://picsum.photos/seed/dn-backpack/800/600'),
        ('vanc@danangmarket.local', 'bat-dong-san', 'Nhà nguyên căn 2 tầng kiệt ô tô đường Ông Ích Khiêm', '3 phòng ngủ, 2 WC, sân để xe rộng, gần chợ Cồn, phù hợp gia đình thuê lâu dài.', 8500000, 'Hải Châu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-17T13:00:00Z'::timestamptz, 'https://picsum.photos/seed/dn-nha-haichau/800/600'),
        ('vana@danangmarket.local', 'bat-dong-san', 'Phòng trọ sinh viên giá rẻ gần ĐH Kinh tế Đà Nẵng', 'Phòng 20m2 có gác, wifi miễn phí, khu vực an ninh yên tĩnh Ngũ Hành Sơn.', 2100000, 'Ngũ Hành Sơn, Đà Nẵng', TRUE, 'da_duyet', '2026-12-17T08:40:00Z'::timestamptz, 'https://picsum.photos/seed/dn-phongtro-dkt/800/600'),
        ('thib@danangmarket.local', 'sach-hoc-tap', 'Bộ sách luyện thi IELTS Cambridge 12-18 (bản đẹp)', 'In rõ nét, chưa làm bài tập bên trong, tặng kèm file audio.', 220000, 'Cẩm Lệ, Đà Nẵng', FALSE, 'da_duyet', '2026-12-16T19:15:00Z'::timestamptz, 'https://picsum.photos/seed/dn-ielts-books/800/600'),
        ('vanc@danangmarket.local', 'sach-hoc-tap', 'Bảng vẽ điện tử Wacom Intuos S cho sinh viên thiết kế', 'Đầy đủ bút và 3 ngòi dự phòng, kết nối USB ổn định.', 1100000, 'Hải Châu, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T16:05:00Z'::timestamptz, 'https://picsum.photos/seed/dn-wacom-s/800/600'),
        ('vana@danangmarket.local', 'do-dien-tu', 'Bàn phím cơ Keychron K2 V2 hotswap switch Brown', 'Kết nối Bluetooth 3 thiết bị hoặc dây Type-C, gõ êm, fullbox keycap Mac/Win.', 1250000, 'Cẩm Lệ, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T13:10:00Z'::timestamptz, 'https://picsum.photos/seed/dn-keychron-k2/800/600'),
        ('thib@danangmarket.local', 'do-gia-dung', 'Quạt điều hòa hơi nước Sunhouse cho phòng khách', 'Dung tích bình 30L, gió mát sâu, có bánh xe di chuyển dễ dàng.', 1450000, 'Thanh Khê, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T11:30:00Z'::timestamptz, 'https://picsum.photos/seed/dn-quat-sunhouse/800/600'),
        ('vanc@danangmarket.local', 'xe-co', 'VinFast Klara S pin LFP màu xanh rêu chính chủ', 'Đi êm, tiết kiệm chi phí, kèm sạc zin theo xe tại Sơn Trà.', 21500000, 'Sơn Trà, Đà Nẵng', TRUE, 'da_duyet', '2026-12-16T09:15:00Z'::timestamptz, 'https://picsum.photos/seed/dn-klara-s/800/600'),
        ('vanc@danangmarket.local', 'do-gia-dung', 'Nồi chiên không dầu (chờ duyệt)', 'Nồi chiên không dầu 3.5L, hoạt động tốt, đang chờ quản trị viên duyệt.', 500000, 'Sơn Trà, Đà Nẵng', FALSE, 'cho_duyet', '2026-12-18T10:00:00Z'::timestamptz, NULL)
),
inserted AS (
    INSERT INTO tin_dang (ma_nguoi_dang, ma_danh_muc, tieu_de, mo_ta, gia, khu_vuc, cong_khai_sdt, trang_thai, ngay_tao)
    SELECT u.ma_nguoi_dung, c.ma_danh_muc, d.tieu_de, d.mo_ta, d.gia, d.khu_vuc, d.cong_khai_sdt, d.trang_thai, d.ngay_tao
    FROM du_lieu_tin d
    JOIN nguoi_dung u ON u.email = d.email_nguoi_dang
    JOIN danh_muc c ON c.duong_dan = d.slug_danh_muc
    RETURNING ma_tin_dang, tieu_de
)
INSERT INTO hinh_anh_tin_dang (ma_tin_dang, duong_dan_anh, thu_tu)
SELECT i.ma_tin_dang, d.anh_url, 0
FROM inserted i
JOIN du_lieu_tin d ON d.tieu_de = i.tieu_de
WHERE d.anh_url IS NOT NULL;
