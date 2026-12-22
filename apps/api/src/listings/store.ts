import { pool } from '../db.ts'

export type ListingStatus =
  | 'approved'
  | 'pending'
  | 'rejected'
  | 'hidden'
  | 'deleted'

export interface ListingRecord {
  id: string
  status: ListingStatus
  rejectionReason?: string
  title: string
  price: number
  description: string
  category: string
  location: string
  createdAt: string
  images: string[]
  seller: { name: string; phone: string | null }
  ownerId: string
}

export interface ReportRecord {
  id: string
  listingId: string
  reporterId: string | null
  reason: string
  status: 'cho_xu_ly' | 'da_xu_ly' | 'bo_qua'
  adminNote?: string
  createdAt: string
}

export const DANH_MUC_MAC_DINH = [
  { maDanhMuc: 1, tenDanhMuc: 'Xe cộ', duongDan: 'xe-co' },
  { maDanhMuc: 2, tenDanhMuc: 'Đồ điện tử', duongDan: 'do-dien-tu' },
  { maDanhMuc: 3, tenDanhMuc: 'Đồ gia dụng', duongDan: 'do-gia-dung' },
  { maDanhMuc: 4, tenDanhMuc: 'Thời trang', duongDan: 'thoi-trang' },
  { maDanhMuc: 5, tenDanhMuc: 'Bất động sản', duongDan: 'bat-dong-san' },
  { maDanhMuc: 6, tenDanhMuc: 'Sách & Học tập', duongDan: 'sach-hoc-tap' },
]

export interface ContactRecord {
  id: string
  listingId: string
  name: string
  phone: string
  message: string
  createdAt: string
}

const listings: ListingRecord[] = [
  {
    id: '1',
    status: 'approved',
    title: 'Xe đạp thể thao cũ',
    price: 1200000,
    description: 'Xe đạp thể thao khung nhôm, phanh đĩa, đi êm. Không có ảnh do người bán chưa chụp.',
    category: 'Xe cộ',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-01-10T08:00:00Z',
    images: [],
    seller: { name: 'Nguyễn Văn A', phone: null },
    ownerId: 'u1',
  },
  {
    id: '2',
    status: 'approved',
    title: 'Laptop văn phòng cũ',
    price: 8500000,
    description: 'Laptop dùng ít, pin còn 90%, kèm sạc và túi chống sốc. Có thể test tại nhà.',
    category: 'Đồ điện tử',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-01-12T09:30:00Z',
    images: [
      'https://picsum.photos/seed/danang-laptop-a/800/600',
      'https://picsum.photos/seed/danang-laptop-b/800/600',
    ],
    seller: { name: 'Trần Thị B', phone: '0900000000' },
    ownerId: 'u1',
  },
  {
    id: '3',
    status: 'pending',
    title: 'Nồi chiên không dầu (chờ duyệt)',
    price: 500000,
    description: 'Nồi chiên không dầu 3.5L, đã qua sử dụng, hoạt động tốt. Đang chờ quản trị viên duyệt.',
    category: 'Đồ gia dụng',
    location: 'Sơn Trà, Đà Nẵng',
    createdAt: '2026-01-15T10:00:00Z',
    images: [],
    seller: { name: 'Lê Văn C', phone: null },
    ownerId: 'u2',
  },
  {
    id: '4',
    status: 'deleted',
    title: 'Quạt điện cũ (đã xóa)',
    price: 300000,
    description: 'Tin đã bị người bán xóa sau khi bán xong.',
    category: 'Đồ gia dụng',
    location: 'Ngũ Hành Sơn, Đà Nẵng',
    createdAt: '2026-01-05T07:00:00Z',
    images: [],
    seller: { name: 'Phạm Văn D', phone: null },
    ownerId: 'u1',
  },
  {
    id: '5',
    status: 'approved',
    title: 'Xe máy cũ đi ít',
    price: 15000000,
    description: 'Xe máy đi ít, giấy tờ đầy đủ, bảo dưỡng định kỳ. Có thể xem xe trực tiếp.',
    category: 'Xe cộ',
    location: 'Cẩm Lệ, Đà Nẵng',
    createdAt: '2026-01-14T11:15:00Z',
    images: ['https://picsum.photos/seed/danang-bike/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0900000001' },
    ownerId: 'u1',
  },
  {
    id: '6',
    status: 'approved',
    title: 'Điện thoại thông minh cũ',
    price: 4200000,
    description: 'Điện thoại 128GB, pin còn tốt, màn hình không trầy. Giao dịch tại trung tâm Đà Nẵng.',
    category: 'Đồ điện tử',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-01-13T14:20:00Z',
    images: [
      'https://picsum.photos/seed/dn-phone-a/800/600',
      'https://picsum.photos/seed/dn-phone-b/800/600',
      'https://picsum.photos/seed/dn-phone-c/800/600',
    ],
    seller: { name: 'Trần Thị B', phone: '0900000002' },
    ownerId: 'u2',
  },
  {
    id: '7',
    status: 'approved',
    title: 'Áo khoác nam size L',
    price: 250000,
    description: 'Áo khoác nam size L, mặc vài lần, chất liệu vải dày, phù hợp thời tiết mát.',
    category: 'Thời trang',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-01-11T08:45:00Z',
    images: ['https://picsum.photos/seed/dn-jacket/800/600'],
    seller: { name: 'Hoàng Văn E', phone: '0900000003' },
    ownerId: 'u3',
  },
  {
    id: '8',
    status: 'approved',
    title: 'Giày sneaker nữ',
    price: 350000,
    description: 'Giày sneaker nữ màu trắng, size 37, mới dùng vài lần. Không công khai SĐT, liên hệ qua biểu mẫu.',
    category: 'Thời trang',
    location: 'Sơn Trà, Đà Nẵng',
    createdAt: '2026-01-09T16:10:00Z',
    images: ['https://picsum.photos/seed/dn-sneaker/800/600'],
    seller: { name: 'Hoàng Thị F', phone: null },
    ownerId: 'u3',
  },
  {
    id: '9',
    status: 'pending',
    title: 'Xe đạp điện cũ (chờ duyệt)',
    price: 5500000,
    description: 'Xe đạp điện ắc quy, đã thay bình mới. Đang chờ duyệt trước khi hiển thị công khai.',
    category: 'Xe cộ',
    location: 'Liên Chiểu, Đà Nẵng',
    createdAt: '2026-01-16T09:00:00Z',
    images: ['https://picsum.photos/seed/dn-ebike/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0900000004' },
    ownerId: 'u1',
  },
  {
    id: '10',
    status: 'hidden',
    title: 'Bàn làm việc gỗ (đã ẩn)',
    price: 1800000,
    description: 'Bàn làm việc gỗ 1m4, có ngăn kéo. Tin đã bị ẩn bởi quản trị viên để kiểm duyệt.',
    category: 'Nội thất',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-01-08T13:00:00Z',
    images: ['https://picsum.photos/seed/dn-desk/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0900000005' },
    ownerId: 'u1',
  },
  {
    id: '11',
    status: 'approved',
    title: 'Ghế văn phòng lưới',
    price: 900000,
    description: 'Ghế văn phòng lưới, có tựa đầu, nâng hạ được. Phù hợp làm việc tại nhà.',
    category: 'Nội thất',
    location: 'Cẩm Lệ, Đà Nẵng',
    createdAt: '2026-01-17T10:30:00Z',
    images: [
      'https://picsum.photos/seed/dn-chair-a/800/600',
      'https://picsum.photos/seed/dn-chair-b/800/600',
    ],
    seller: { name: 'Trần Thị B', phone: '0900000006' },
    ownerId: 'u2',
  },
  {
    id: '12',
    status: 'approved',
    title: 'Sách lập trình cơ bản',
    price: 120000,
    description: 'Sách lập trình cơ bản cho người mới, còn mới 95%, không có ảnh.',
    category: 'Sách',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-01-18T07:40:00Z',
    images: [],
    seller: { name: 'Hoàng Văn E', phone: null },
    ownerId: 'u3',
  },
  {
    id: '13',
    status: 'approved',
    title: 'Truyện tranh trọn bộ',
    price: 450000,
    description: 'Truyện tranh trọn bộ 10 tập, giấy còn trắng, bìa đẹp. Giao dịch tại Hải Châu.',
    category: 'Sách',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-01-19T15:05:00Z',
    images: ['https://picsum.photos/seed/dn-comic/800/600'],
    seller: { name: 'Trần Thị B', phone: '0900000007' },
    ownerId: 'u2',
  },
  {
    id: '14',
    status: 'approved',
    title: 'Bộ bàn ghế ăn 6 người',
    price: 4200000,
    description: 'Bộ bàn ghế ăn bằng gỗ công nghiệp, 6 ghế, đã qua sử dụng nhưng còn đẹp.',
    category: 'Đồ gia dụng',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-01-20T11:20:00Z',
    images: [
      'https://picsum.photos/seed/dn-table-a/800/600',
      'https://picsum.photos/seed/dn-table-b/800/600',
      'https://picsum.photos/seed/dn-table-c/800/600',
      'https://picsum.photos/seed/dn-table-d/800/600',
    ],
    seller: { name: 'Nguyễn Văn A', phone: '0900000008' },
    ownerId: 'u1',
  },
  {
    id: '15',
    status: 'approved',
    title: 'Máy tính bảng cũ',
    price: 3200000,
    description: 'Máy tính bảng 64GB, dùng cho học tập và giải trí, không có ảnh và không công khai SĐT.',
    category: 'Đồ điện tử',
    location: 'Sơn Trà, Đà Nẵng',
    createdAt: '2026-01-21T09:10:00Z',
    images: [],
    seller: { name: 'Hoàng Văn E', phone: null },
    ownerId: 'u3',
  },
  {
    id: '16',
    status: 'pending',
    title: 'Váy công sở (chờ duyệt)',
    price: 280000,
    description: 'Váy công sở màu xanh navy, size M, mặc 2 lần. Tin đang chờ duyệt.',
    category: 'Thời trang',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-01-22T14:00:00Z',
    images: [
      'https://picsum.photos/seed/dn-dress-a/800/600',
      'https://picsum.photos/seed/dn-dress-b/800/600',
    ],
    seller: { name: 'Trần Thị B', phone: '0900000009' },
    ownerId: 'u2',
  },
  {
    id: '17',
    status: 'approved',
    title: 'Xe đạp gấp gọn',
    price: 2100000,
    description: 'Xe đạp gấp gọn, bánh nhỏ, dễ mang theo khi đi làm bằng xe buýt.',
    category: 'Xe cộ',
    location: 'Liên Chiểu, Đà Nẵng',
    createdAt: '2026-01-23T08:30:00Z',
    images: ['https://picsum.photos/seed/dn-folding-bike/800/600'],
    seller: { name: 'Hoàng Văn E', phone: null },
    ownerId: 'u3',
  },
  {
    id: '18',
    status: 'hidden',
    title: 'Sách tiếng Anh (đã ẩn)',
    price: 150000,
    description: 'Sách tiếng Anh giao tiếp, tin bị ẩn tạm thời do trùng nội dung.',
    category: 'Sách',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-01-07T16:45:00Z',
    images: [],
    seller: { name: 'Trần Thị B', phone: null },
    ownerId: 'u2',
  },
  {
    id: '19',
    status: 'approved',
    title: 'Kệ tivi gỗ treo tường',
    price: 1350000,
    description: 'Kệ tivi gỗ treo tường, dài 1m8, chịu được tivi 55 inch. Có thể lắp đặt miễn phí trong nội thành.',
    category: 'Nội thất',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-01-24T10:00:00Z',
    images: [
      'https://picsum.photos/seed/dn-tv-stand-a/800/600',
      'https://picsum.photos/seed/dn-tv-stand-b/800/600',
    ],
    seller: { name: 'Hoàng Văn E', phone: '0900000010' },
    ownerId: 'u3',
  },
  {
    id: '20',
    status: 'approved',
    title: 'Máy lọc không khí mini',
    price: 750000,
    description: 'Máy lọc không khí mini dùng cho phòng ngủ, đã vệ sinh, hoạt động êm.',
    category: 'Đồ gia dụng',
    location: 'Sơn Trà, Đà Nẵng',
    createdAt: '2026-01-25T13:15:00Z',
    images: [
      'https://picsum.photos/seed/dn-purifier-a/800/600',
      'https://picsum.photos/seed/dn-purifier-b/800/600',
      'https://picsum.photos/seed/dn-purifier-c/800/600',
    ],
    seller: { name: 'Nguyễn Văn A', phone: null },
    ownerId: 'u1',
  },
  {
    id: '21',
    status: 'approved',
    title: 'Honda Vision 2022 trắng chính chủ biển 43',
    price: 26500000,
    description: 'Xe nữ đi giữ kỹ, bảo dưỡng định kỳ tại hãng, odo 14.000km, xem xe tại Hải Châu.',
    category: 'Xe cộ',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-12-18T14:20:00Z',
    images: ['https://picsum.photos/seed/dn-vision-2022/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '22',
    status: 'approved',
    title: 'iPhone 14 Pro 128GB tím quốc tế zin áp',
    price: 13900000,
    description: 'Pin 88%, ngoại hình đẹp không cấn móp, full chức năng, bao test 7 ngày tại Thanh Khê.',
    category: 'Đồ điện tử',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-12-18T11:10:00Z',
    images: ['https://picsum.photos/seed/dn-iphone14pro/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '23',
    status: 'approved',
    title: 'Phòng trọ mới xây gần biển Mỹ Khê có gác lửng',
    price: 3200000,
    description: 'Phòng 28m2 sạch sẽ, điều hòa, nóng lạnh, máy giặt chung, giờ giấc tự do tại Sơn Trà.',
    category: 'Bất động sản',
    location: 'Sơn Trà, Đà Nẵng',
    createdAt: '2026-12-18T09:45:00Z',
    images: ['https://picsum.photos/seed/dn-phongtro-sontra/800/600'],
    seller: { name: 'Lê Văn C', phone: '0905666777' },
    ownerId: 'u3',
  },
  {
    id: '24',
    status: 'approved',
    title: 'MacBook Air M1 256GB Space Gray chính hãng',
    price: 12800000,
    description: 'Máy ít dùng, pin 94%, kèm sạc zin và túi chống sốc, ưu tiên sinh viên ĐH Bách Khoa.',
    category: 'Đồ điện tử',
    location: 'Liên Chiểu, Đà Nẵng',
    createdAt: '2026-12-18T08:15:00Z',
    images: ['https://picsum.photos/seed/dn-macbook-m1/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '25',
    status: 'approved',
    title: 'Tủ lạnh Toshiba Inverter 180L chạy êm tiết kiệm điện',
    price: 2400000,
    description: 'Chuyển phòng trọ cần nhượng lại tủ lạnh còn mới 90%, làm lạnh nhanh, hỗ trợ chở nội thành.',
    category: 'Đồ gia dụng',
    location: 'Ngũ Hành Sơn, Đà Nẵng',
    createdAt: '2026-12-17T19:30:00Z',
    images: ['https://picsum.photos/seed/dn-tulanh-nhs/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '26',
    status: 'approved',
    title: 'Combo 5 giáo trình Công nghệ phần mềm & Cấu trúc dữ liệu',
    price: 160000,
    description: 'Sách sạch đẹp không ghi chú nhiều, phù hợp sinh viên CNTT khu vực Hòa Khánh.',
    category: 'Sách & Học tập',
    location: 'Liên Chiểu, Đà Nẵng',
    createdAt: '2026-12-17T16:40:00Z',
    images: ['https://picsum.photos/seed/dn-sach-cntt/800/600'],
    seller: { name: 'Lê Văn C', phone: null },
    ownerId: 'u3',
  },
  {
    id: '27',
    status: 'approved',
    title: 'Áo khoác gió Uniqlo chính hãng size M màu xanh rêu',
    price: 380000,
    description: 'Mặc đúng 2 lần, chống nước nhẹ, phù hợp thời tiết Đà Nẵng cuối năm.',
    category: 'Thời trang',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-12-17T15:05:00Z',
    images: ['https://picsum.photos/seed/dn-ao-uniqlo/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '28',
    status: 'approved',
    title: 'Căn hộ mini full nội thất gần cầu Trần Thị Lý',
    price: 4500000,
    description: 'Diện tích 35m2, ban công thoáng mát, thang máy, khóa vân tay an ninh.',
    category: 'Bất động sản',
    location: 'Ngũ Hành Sơn, Đà Nẵng',
    createdAt: '2026-12-17T11:20:00Z',
    images: ['https://picsum.photos/seed/dn-canho-nhs/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '29',
    status: 'approved',
    title: 'Máy giặt Electrolux cửa ngang 8kg còn bảo hành',
    price: 3700000,
    description: 'Giặt êm, không rung lắc, có thể qua xem và test trực tiếp tại Cẩm Lệ.',
    category: 'Đồ gia dụng',
    location: 'Cẩm Lệ, Đà Nẵng',
    createdAt: '2026-12-17T09:00:00Z',
    images: ['https://picsum.photos/seed/dn-maygiat-cl/800/600'],
    seller: { name: 'Lê Văn C', phone: '0905666777' },
    ownerId: 'u3',
  },
  {
    id: '30',
    status: 'approved',
    title: 'Yamaha Exciter 150 đời 2021 xanh GP',
    price: 23800000,
    description: 'Máy zin nguyên bản, thay nhớt đều đặn, sang tên nhanh gọn tại Đà Nẵng.',
    category: 'Xe cộ',
    location: 'Cẩm Lệ, Đà Nẵng',
    createdAt: '2026-12-16T20:15:00Z',
    images: ['https://picsum.photos/seed/dn-exciter-150/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '31',
    status: 'approved',
    title: 'Màn hình Dell UltraSharp 24 inch FHD IPS',
    price: 2850000,
    description: 'Không điểm chết, màu chuẩn cho dân code và thiết kế, kèm cáp HDMI zin.',
    category: 'Đồ điện tử',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-12-16T17:45:00Z',
    images: ['https://picsum.photos/seed/dn-dell-monitor/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '32',
    status: 'approved',
    title: 'Máy tính khoa học Casio fx-580VN X chính hãng',
    price: 420000,
    description: 'Còn tem chống giả, bấm nhạy, cần pass lại sau khi thi xong.',
    category: 'Sách & Học tập',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-12-16T14:30:00Z',
    images: ['https://picsum.photos/seed/dn-casio-580/800/600'],
    seller: { name: 'Lê Văn C', phone: null },
    ownerId: 'u3',
  },
  {
    id: '33',
    status: 'approved',
    title: 'Giày Nike Air Force 1 trắng size 41 còn hộp',
    price: 950000,
    description: 'Đi vài lần, đế còn mới nguyên, bao check trực tiếp tại Sơn Trà.',
    category: 'Thời trang',
    location: 'Sơn Trà, Đà Nẵng',
    createdAt: '2026-12-16T10:20:00Z',
    images: ['https://picsum.photos/seed/dn-nike-af1/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '34',
    status: 'approved',
    title: 'Đất nền mặt tiền đường nhựa 5m5 xã Hòa Tiến',
    price: 1150000000,
    description: 'Diện tích 100m2 (5x20), sổ đỏ chính chủ, khu dân cư đông đúc Hòa Vang.',
    category: 'Bất động sản',
    location: 'Hòa Vang, Đà Nẵng',
    createdAt: '2026-12-16T08:50:00Z',
    images: ['https://picsum.photos/seed/dn-dat-hoavang/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '35',
    status: 'approved',
    title: 'Bàn làm việc gỗ thông 1m2 kèm ghế xoay văn phòng',
    price: 890000,
    description: 'Cả bộ còn chắc chắn, phù hợp làm việc tại nhà hoặc góc học tập.',
    category: 'Đồ gia dụng',
    location: 'Hòa Vang, Đà Nẵng',
    createdAt: '2026-12-16T07:30:00Z',
    images: ['https://picsum.photos/seed/dn-ban-lam-viec/800/600'],
    seller: { name: 'Lê Văn C', phone: '0905666777' },
    ownerId: 'u3',
  },
  {
    id: '36',
    status: 'approved',
    title: 'iPad Air 5 M1 64GB WiFi xanh dương đẹp 99%',
    price: 10900000,
    description: 'Máy dùng kỹ, kèm bao da và bút cảm ứng, pin còn 95%, test thoải mái tại Hải Châu.',
    category: 'Đồ điện tử',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-12-18T17:10:00Z',
    images: ['https://picsum.photos/seed/dn-ipad-air5/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '37',
    status: 'approved',
    title: 'Tai nghe Sony WH-1000XM4 chống ồn chủ động',
    price: 3450000,
    description: 'Fullbox hộp đựng và dây cáp, đệm tai êm chưa bong tróc, nghe nhạc cực hay.',
    category: 'Đồ điện tử',
    location: 'Sơn Trà, Đà Nẵng',
    createdAt: '2026-12-18T15:50:00Z',
    images: ['https://picsum.photos/seed/dn-sony-xm4/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '38',
    status: 'approved',
    title: 'Honda SH Mode 2023 xám xi măng odo 6.000km',
    price: 53500000,
    description: 'Xe chính chủ biển 43, dán keo nguyên chiếc từ lúc mới mua, xem xe tại Thanh Khê.',
    category: 'Xe cộ',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-12-18T13:30:00Z',
    images: ['https://picsum.photos/seed/dn-shmode-2023/800/600'],
    seller: { name: 'Lê Văn C', phone: '0905666777' },
    ownerId: 'u3',
  },
  {
    id: '39',
    status: 'approved',
    title: 'Xe đạp địa hình Giant ATX 660 khung nhôm',
    price: 4200000,
    description: 'Bộ đề Shimano 21 tốc độ mượt mà, phù hợp tập thể dục ven biển Mỹ Khê.',
    category: 'Xe cộ',
    location: 'Ngũ Hành Sơn, Đà Nẵng',
    createdAt: '2026-12-18T12:00:00Z',
    images: ['https://picsum.photos/seed/dn-giant-atx/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '40',
    status: 'approved',
    title: 'Ghế công thái học Sihoo M18 màu đen còn mới',
    price: 1950000,
    description: 'Tựa đầu và lưng lưới thoáng mát, ngả lưng tốt cho dân IT làm việc tại nhà.',
    category: 'Đồ gia dụng',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-12-18T10:30:00Z',
    images: ['https://picsum.photos/seed/dn-sihoo-m18/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '41',
    status: 'approved',
    title: 'Nồi cơm điện tử Toshiba 1.8L nấu cơm ngon',
    price: 780000,
    description: 'Lòng nồi dày không trầy chống dính, hẹn giờ nấu tiện lợi.',
    category: 'Đồ gia dụng',
    location: 'Liên Chiểu, Đà Nẵng',
    createdAt: '2026-12-17T21:00:00Z',
    images: ['https://picsum.photos/seed/dn-rice-cooker/800/600'],
    seller: { name: 'Lê Văn C', phone: null },
    ownerId: 'u3',
  },
  {
    id: '42',
    status: 'approved',
    title: 'Áo sơ mi linen nam trắng form rộng size L',
    price: 210000,
    description: 'Vải mát, mặc 1 lần đi chụp ảnh, giặt sạch sẽ thơm tho.',
    category: 'Thời trang',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-12-17T18:10:00Z',
    images: ['https://picsum.photos/seed/dn-shirt-linen/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '43',
    status: 'approved',
    title: 'Balo laptop Herschel 15.6 inch chống sốc',
    price: 650000,
    description: 'Dây kéo mượt, ngăn chống sốc dày dặn, màu xanh navy sạch sẽ.',
    category: 'Thời trang',
    location: 'Liên Chiểu, Đà Nẵng',
    createdAt: '2026-12-17T14:25:00Z',
    images: ['https://picsum.photos/seed/dn-backpack/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '44',
    status: 'approved',
    title: 'Nhà nguyên căn 2 tầng kiệt ô tô đường Ông Ích Khiêm',
    price: 8500000,
    description: '3 phòng ngủ, 2 WC, sân để xe rộng, gần chợ Cồn, phù hợp gia đình thuê lâu dài.',
    category: 'Bất động sản',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-12-17T13:00:00Z',
    images: ['https://picsum.photos/seed/dn-nha-haichau/800/600'],
    seller: { name: 'Lê Văn C', phone: '0905666777' },
    ownerId: 'u3',
  },
  {
    id: '45',
    status: 'approved',
    title: 'Phòng trọ sinh viên giá rẻ gần ĐH Kinh tế Đà Nẵng',
    price: 2100000,
    description: 'Phòng 20m2 có gác, wifi miễn phí, khu vực an ninh yên tĩnh Ngũ Hành Sơn.',
    category: 'Bất động sản',
    location: 'Ngũ Hành Sơn, Đà Nẵng',
    createdAt: '2026-12-17T08:40:00Z',
    images: ['https://picsum.photos/seed/dn-phongtro-dkt/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '46',
    status: 'approved',
    title: 'Bộ sách luyện thi IELTS Cambridge 12-18 (bản đẹp)',
    price: 220000,
    description: 'In rõ nét, chưa làm bài tập bên trong, tặng kèm file audio.',
    category: 'Sách & Học tập',
    location: 'Cẩm Lệ, Đà Nẵng',
    createdAt: '2026-12-16T19:15:00Z',
    images: ['https://picsum.photos/seed/dn-ielts-books/800/600'],
    seller: { name: 'Trần Thị B', phone: null },
    ownerId: 'u2',
  },
  {
    id: '47',
    status: 'approved',
    title: 'Bảng vẽ điện tử Wacom Intuos S cho sinh viên thiết kế',
    price: 1100000,
    description: 'Đầy đủ bút và 3 ngòi dự phòng, kết nối USB ổn định.',
    category: 'Sách & Học tập',
    location: 'Hải Châu, Đà Nẵng',
    createdAt: '2026-12-16T16:05:00Z',
    images: ['https://picsum.photos/seed/dn-wacom-s/800/600'],
    seller: { name: 'Lê Văn C', phone: '0905666777' },
    ownerId: 'u3',
  },
  {
    id: '48',
    status: 'approved',
    title: 'Bàn phím cơ Keychron K2 V2 hotswap switch Brown',
    price: 1250000,
    description: 'Kết nối Bluetooth 3 thiết bị hoặc dây Type-C, gõ êm, fullbox keycap Mac/Win.',
    category: 'Đồ điện tử',
    location: 'Cẩm Lệ, Đà Nẵng',
    createdAt: '2026-12-16T13:10:00Z',
    images: ['https://picsum.photos/seed/dn-keychron-k2/800/600'],
    seller: { name: 'Nguyễn Văn A', phone: '0905111222' },
    ownerId: 'u1',
  },
  {
    id: '49',
    status: 'approved',
    title: 'Quạt điều hòa hơi nước Sunhouse cho phòng khách',
    price: 1450000,
    description: 'Dung tích bình 30L, gió mát sâu, có bánh xe di chuyển dễ dàng.',
    category: 'Đồ gia dụng',
    location: 'Thanh Khê, Đà Nẵng',
    createdAt: '2026-12-16T11:30:00Z',
    images: ['https://picsum.photos/seed/dn-quat-sunhouse/800/600'],
    seller: { name: 'Trần Thị B', phone: '0905333444' },
    ownerId: 'u2',
  },
  {
    id: '50',
    status: 'approved',
    title: 'VinFast Klara S pin LFP màu xanh rêu chính chủ',
    price: 21500000,
    description: 'Đi êm, tiết kiệm chi phí, kèm sạc zin theo xe tại Sơn Trà.',
    category: 'Xe cộ',
    location: 'Sơn Trà, Đà Nẵng',
    createdAt: '2026-12-16T09:15:00Z',
    images: ['https://picsum.photos/seed/dn-klara-s/800/600'],
    seller: { name: 'Lê Văn C', phone: '0905666777' },
    ownerId: 'u3',
  },
]

const useMemoryStore =
  process.env.NODE_ENV === 'test' ||
  !process.env.PGDATABASE ||
  !process.env.PGPASSWORD
const favorites = new Map<string, Set<string>>()
const contacts: ContactRecord[] = []

type ListingRow = {
  ma_tin_dang: number
  trang_thai: 'cho_duyet' | 'da_duyet' | 'tu_choi' | 'da_an' | 'da_xoa'
  ly_do_tu_choi: string | null
  tieu_de: string
  gia: string | number
  mo_ta: string
  ten_danh_muc: string
  khu_vuc: string
  ngay_tao: Date | string
  ma_nguoi_dung_code: string | null
  ma_nguoi_dang: number
  ho_ten: string
  so_dien_thoai: string | null
  cong_khai_sdt: boolean
  anh_urls?: string[]
}

function statusFromDb(status: ListingRow['trang_thai']): ListingStatus {
  const map: Record<ListingRow['trang_thai'], ListingStatus> = {
    cho_duyet: 'pending',
    da_duyet: 'approved',
    tu_choi: 'rejected',
    da_an: 'hidden',
    da_xoa: 'deleted',
  }
  return map[status]
}

function statusToDb(status: ListingStatus): ListingRow['trang_thai'] {
  const map: Record<ListingStatus, ListingRow['trang_thai']> = {
    pending: 'cho_duyet',
    approved: 'da_duyet',
    rejected: 'tu_choi',
    hidden: 'da_an',
    deleted: 'da_xoa',
  }
  return map[status]
}

function mapListing(row: ListingRow): ListingRecord {
  const images = row.anh_urls ?? []
  return {
    id: String(row.ma_tin_dang),
    status: statusFromDb(row.trang_thai),
    rejectionReason: row.ly_do_tu_choi ?? undefined,
    title: row.tieu_de,
    price: Number(row.gia),
    description: row.mo_ta,
    category: row.ten_danh_muc,
    location: row.khu_vuc,
    createdAt: new Date(row.ngay_tao).toISOString(),
    images,
    seller: {
      name: row.ho_ten,
      phone: row.cong_khai_sdt ? row.so_dien_thoai : null,
    },
    ownerId: row.ma_nguoi_dung_code ?? `u${row.ma_nguoi_dang}`,
  }
}

async function findListingRow(id: string): Promise<ListingRow | undefined> {
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId < 1) return undefined
  const result = await pool.query<ListingRow>(
    `SELECT t.*, d.ten_danh_muc, u.ho_ten, u.so_dien_thoai,
            u.ma_nguoi_dung_code,
            COALESCE(
              ARRAY(
                SELECT h.duong_dan_anh
                FROM hinh_anh_tin_dang h
                WHERE h.ma_tin_dang = t.ma_tin_dang
                ORDER BY h.thu_tu, h.ma_hinh_anh
              ),
              ARRAY[]::text[]
            ) AS anh_urls
     FROM tin_dang t
     JOIN danh_muc d ON d.ma_danh_muc = t.ma_danh_muc
     JOIN nguoi_dung u ON u.ma_nguoi_dung = t.ma_nguoi_dang
     WHERE t.ma_tin_dang = $1
     LIMIT 1`,
    [numericId],
  )
  return result.rows[0]
}

export function findListing(
  id: string,
): ListingRecord | undefined {
  if (useMemoryStore) {
    return listings.find((listing) => listing.id === id)
  }
  return listings.find((listing) => listing.id === id)
}

export function isOwner(
  listing: ListingRecord,
  user: string | null,
): boolean {
  return user !== null && listing.ownerId === user
}

export function isFavorite(
  user: string,
  listingId: string,
): boolean {
  if (useMemoryStore) {
    return favorites.get(user)?.has(listingId) ?? false
  }
  return favorites.get(user)?.has(listingId) ?? false
}

export function setFavorite(
  user: string,
  listingId: string,
  value: boolean,
): void {
  if (useMemoryStore) {
    const current = favorites.get(user) ?? new Set<string>()
    if (value) current.add(listingId)
    else current.delete(listingId)
    favorites.set(user, current)
    return
  }
  const current = favorites.get(user) ?? new Set<string>()
  if (value) current.add(listingId)
  else current.delete(listingId)
  favorites.set(user, current)
}

export function addContact(input: {
  listingId: string
  name: string
  phone: string
  message: string
}): ContactRecord {
  if (useMemoryStore) {
    const record: ContactRecord = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...input,
    }
    contacts.push(record)
    return record
  }
  const record: ContactRecord = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...input,
  }
  contacts.push(record)
  return record
}

export interface SellerContactItem {
  id: string
  listingId: string
  listingTitle: string
  buyerName: string
  buyerPhone: string
  message: string
  createdAt: string
}

export function listMyContacts(ownerId: string): SellerContactItem[] {
  const myListingsById = new Map(
    listMyListings(ownerId).map((item) => [item.id, item.title]),
  )

  return contacts
    .filter((c) => myListingsById.has(c.listingId))
    .map((c) => ({
      id: c.id,
      listingId: c.listingId,
      listingTitle: myListingsById.get(c.listingId) ?? 'Tin đăng',
      buyerName: c.name,
      buyerPhone: c.phone,
      message: c.message,
      createdAt: c.createdAt,
    }))
    .reverse()
}

export interface ListingQuery {
  keyword?: string
  category?: string
  subcategory?: string
  location?: string
  minPrice?: number
  maxPrice?: number
  sort?: 'newest' | 'oldest' | 'price_asc' | 'price_desc'
  page?: number
  pageSize?: number
}

// Danh sách công khai có lọc, sắp xếp và phân trang.
export function listListings(query: ListingQuery = {}) {
  const keyword = query.keyword?.trim().toLowerCase() ?? ''
  const category = query.category?.trim().toLowerCase() ?? ''
  const subcategory = query.subcategory?.trim().toLowerCase() ?? ''
  const location = query.location?.trim().toLowerCase() ?? ''
  const page = Math.max(1, query.page ?? 1)
  const pageSize = Math.max(1, Math.min(50, query.pageSize ?? 12))

  const filtered = listings
    .filter((listing) => listing.status === 'approved')
    .filter((listing) =>
      !keyword ||
      `${listing.title} ${listing.description} ${listing.location}`
        .toLowerCase()
        .includes(keyword),
    )
    .filter((listing) =>
      !category ||
      listing.category.toLowerCase() === category,
    )
    // Danh mục con hiện chưa có cột riêng trong schema; lọc theo cụm từ trong tiêu đề/mô tả.
    .filter((listing) =>
      !subcategory ||
      `${listing.title} ${listing.description}`.toLowerCase().includes(subcategory),
    )
    .filter((listing) =>
      !location ||
      listing.location.toLowerCase().includes(location),
    )
    .filter((listing) =>
      query.minPrice === undefined || listing.price >= query.minPrice,
    )
    .filter((listing) =>
      query.maxPrice === undefined || listing.price <= query.maxPrice,
    )

  switch (query.sort) {
    case 'oldest':
      filtered.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      break
    case 'price_asc':
      filtered.sort((a, b) => a.price - b.price)
      break
    case 'price_desc':
      filtered.sort((a, b) => b.price - a.price)
      break
    default:
      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const offset = (safePage - 1) * pageSize
  const items = filtered
    .slice(offset, offset + pageSize)
    .map((listing) => ({
      id: listing.id,
      status: listing.status,
      title: listing.title,
      price: listing.price,
      category: listing.category,
      location: listing.location,
      createdAt: listing.createdAt,
      image: listing.images[0] ?? null,
    }))

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
  }
}

export function toDetail(listing: ListingRecord, user: string | null) {
  const similar = listings
    .filter(
      (item) =>
        item.id !== listing.id &&
        item.status === 'approved' &&
        item.category === listing.category,
    )
    .slice(0, 4)
    .map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price,
      location: item.location,
      image: item.images[0] ?? null,
    }))

  return {
    id: listing.id,
    status: listing.status,
    title: listing.title,
    price: listing.price,
    description: listing.description,
    category: listing.category,
    location: listing.location,
    createdAt: listing.createdAt,
    images: listing.images,
    seller: { name: listing.seller.name, phone: listing.seller.phone },
    isFavorite: user ? isFavorite(user, listing.id) : false,
    similar,
  }
}

const reports: ReportRecord[] = []
let nextListingId = 100

export function listMyListings(ownerId: string) {
  return listings
    .filter((item) => item.ownerId === ownerId && item.status !== 'deleted')
    .map((item) => ({
      id: item.id,
      status: item.status,
      rejectionReason: item.rejectionReason ?? null,
      title: item.title,
      price: item.price,
      description: item.description,
      category: item.category,
      location: item.location,
      createdAt: item.createdAt,
      images: item.images,
    }))
}

export function createListing(input: {
  ownerId: string
  sellerName: string
  sellerPhone: string | null
  title: string
  price: number
  description: string
  category: string
  location: string
  images: string[]
}): ListingRecord {
  const record: ListingRecord = {
    id: String(nextListingId++),
    status: 'pending',
    title: input.title,
    price: input.price,
    description: input.description,
    category: input.category,
    location: input.location,
    createdAt: new Date().toISOString(),
    images: input.images,
    seller: { name: input.sellerName, phone: input.sellerPhone },
    ownerId: input.ownerId,
  }
  listings.unshift(record)
  return record
}

export function updateListing(
  id: string,
  patch: {
    title?: string
    price?: number
    description?: string
    category?: string
    location?: string
    images?: string[]
  },
): ListingRecord | undefined {
  const listing = findListing(id)
  if (!listing || listing.status === 'deleted') return undefined

  if (patch.title !== undefined) listing.title = patch.title
  if (patch.price !== undefined) listing.price = patch.price
  if (patch.description !== undefined) listing.description = patch.description
  if (patch.category !== undefined) listing.category = patch.category
  if (patch.location !== undefined) listing.location = patch.location
  if (patch.images !== undefined) listing.images = patch.images

  // Sau khi người đăng chỉnh sửa, đưa về trạng thái chờ duyệt lại
  listing.status = 'pending'
  delete listing.rejectionReason
  return listing
}

export function softDeleteListing(id: string): boolean {
  const listing = findListing(id)
  if (!listing || listing.status === 'deleted') return false
  listing.status = 'deleted'
  return true
}

export function listAllListingsForAdmin(statusFilter?: string) {
  return listings
    .filter((item) => {
      if (item.status === 'deleted') return false
      if (statusFilter && item.status !== statusFilter) return false
      return true
    })
    .map((item) => ({
      id: item.id,
      status: item.status,
      rejectionReason: item.rejectionReason ?? null,
      title: item.title,
      price: item.price,
      category: item.category,
      location: item.location,
      createdAt: item.createdAt,
      ownerId: item.ownerId,
      seller: item.seller,
    }))
}

export function moderateListing(
  id: string,
  status: 'approved' | 'rejected' | 'hidden',
  reason?: string,
): ListingRecord | undefined {
  const listing = findListing(id)
  if (!listing || listing.status === 'deleted') return undefined
  listing.status = status
  if (status === 'rejected' && reason) {
    listing.rejectionReason = reason
  } else if (status === 'approved') {
    delete listing.rejectionReason
  }
  return listing
}

export function addReport(input: {
  listingId: string
  reporterId: string | null
  reason: string
}): ReportRecord {
  const record: ReportRecord = {
    id: crypto.randomUUID(),
    listingId: input.listingId,
    reporterId: input.reporterId,
    reason: input.reason,
    status: 'cho_xu_ly',
    createdAt: new Date().toISOString(),
  }
  reports.unshift(record)
  return record
}

export function listReports() {
  return reports
}

export function resolveReport(
  id: string,
  status: 'da_xu_ly' | 'bo_qua',
  adminNote?: string,
): ReportRecord | undefined {
  const report = reports.find((r) => r.id === id)
  if (!report) return undefined
  report.status = status
  if (adminNote) report.adminNote = adminNote
  return report
}