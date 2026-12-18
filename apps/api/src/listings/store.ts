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
]

const favorites = new Map<string, Set<string>>()
const contacts: ContactRecord[] = []

export function findListing(id: string): ListingRecord | undefined {
  return listings.find((listing) => listing.id === id)
}

export function isOwner(listing: ListingRecord, user: string | null): boolean {
  return user !== null && listing.ownerId === user
}

export function isFavorite(user: string, listingId: string): boolean {
  return favorites.get(user)?.has(listingId) ?? false
}

export function setFavorite(user: string, listingId: string, value: boolean): void {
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
  const record: ContactRecord = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...input,
  }
  contacts.push(record)
  return record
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