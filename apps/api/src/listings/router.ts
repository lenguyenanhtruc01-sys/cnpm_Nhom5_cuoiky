
import { Router, type Request } from 'express'

import {
  requireAuth,
  optionalAuth,
  type AuthenticatedRequest,
} from '../auth/middleware.ts'

import {
  addContact,
  addReport,
  createListing,
  findListing,
  isOwner,
  listListings,
  listMyListings,
  setFavorite,
  softDeleteListing,
  toDetail,
  updateListing,
} from './store.ts'

export const listingsRouter = Router()

// Lấy mã người dùng đã được middleware xác thực.
function currentUserId(req: Request): string | null {
  return (
    (req as AuthenticatedRequest).currentUser?.maNguoiDung ?? null
  )
}

// Lấy mã tin đăng và kiểm tra kiểu dữ liệu.
function getListingId(req: Request): string | null {
  const id = req.params.id

  if (typeof id !== 'string' || !id.trim()) {
    return null
  }

  return id.trim()
}

// Đọc dữ liệu gửi lên từ request.
function readBody(req: Request): Record<string, unknown> {
  return (req.body ?? {}) as Record<string, unknown>
}

// =====================================================
// 1. DANH SÁCH TIN ĐĂNG
// GET /api/listings
// =====================================================

listingsRouter.get('/', (_req, res) => {
  const req = _req
  const readNumber = (name: string): number | undefined => {
    const raw = req.query[name]
    if (typeof raw !== 'string' || !raw.trim()) return undefined
    const value = Number(raw)
    return Number.isFinite(value) ? value : undefined
  }

  const minPrice = readNumber('minPrice')
  const maxPrice = readNumber('maxPrice')
  const page = readNumber('page')
  const pageSize = readNumber('pageSize')

  if (
    (req.query.minPrice !== undefined && minPrice === undefined) ||
    (req.query.maxPrice !== undefined && maxPrice === undefined) ||
    (req.query.page !== undefined && page === undefined) ||
    (req.query.pageSize !== undefined && pageSize === undefined)
  ) {
    return res.status(400).json({
      message: 'Tham số số trang hoặc khoảng giá không hợp lệ.',
    })
  }

  if (minPrice !== undefined && minPrice < 0) {
    return res.status(400).json({ message: 'Giá tối thiểu không hợp lệ.' })
  }

  if (maxPrice !== undefined && maxPrice < 0) {
    return res.status(400).json({ message: 'Giá tối đa không hợp lệ.' })
  }

  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice > maxPrice
  ) {
    return res.status(400).json({
      message: 'Giá tối thiểu không được lớn hơn giá tối đa.',
    })
  }

  const sort = req.query.sort
  if (
    sort !== undefined &&
    typeof sort === 'string' &&
    !['newest', 'oldest', 'price_asc', 'price_desc'].includes(sort)
  ) {
    return res.status(400).json({ message: 'Kiểu sắp xếp không hợp lệ.' })
  }

  if (page !== undefined && (!Number.isInteger(page) || page < 1)) {
    return res.status(400).json({ message: 'Số trang không hợp lệ.' })
  }

  if (
    pageSize !== undefined &&
    (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50)
  ) {
    return res.status(400).json({
      message: 'Kích thước trang phải từ 1 đến 50.',
    })
  }

  const readText = (name: string): string | undefined => {
    const value = req.query[name]
    return typeof value === 'string' ? value : undefined
  }

  return res.json(
    listListings({
      keyword: readText('keyword'),
      category: readText('category'),
      subcategory: readText('subcategory'),
      location: readText('location'),
      minPrice,
      maxPrice,
      sort:
        typeof sort === 'string'
          ? sort as 'newest' | 'oldest' | 'price_asc' | 'price_desc'
          : 'newest',
      page,
      pageSize,
    }),
  )
})

// =====================================================
// 2. DANH SÁCH TIN CỦA TÔI
// GET /api/listings/mine
// Yêu cầu đăng nhập.
// =====================================================

listingsRouter.get(
  '/mine',
  requireAuth,
  (req: AuthenticatedRequest, res) => {
    const user = req.currentUser

    if (!user) {
      return res.status(401).json({
        message: 'Bạn cần đăng nhập để xem tin của mình.',
      })
    }

    return res.json({
      items: listMyListings(user.maNguoiDung),
    })
  },
)

// =====================================================
// 3. ĐĂNG TIN MỚI
// POST /api/listings
// Tin mới có trạng thái chờ duyệt.
// =====================================================

listingsRouter.post(
  '/',
  requireAuth,
  (req: AuthenticatedRequest, res) => {
    const user = req.currentUser

    if (!user) {
      return res.status(401).json({
        message: 'Bạn cần đăng nhập để đăng tin.',
      })
    }

    const body = readBody(req)

    const title =
      typeof body.title === 'string' ? body.title.trim() : ''

    const description =
      typeof body.description === 'string'
        ? body.description.trim()
        : ''

    const category =
      typeof body.category === 'string'
        ? body.category.trim()
        : ''

    const location =
      typeof body.location === 'string'
        ? body.location.trim()
        : ''

    const price = Number(body.price)

    const images = Array.isArray(body.images)
      ? body.images.filter(
          (item): item is string => typeof item === 'string',
        )
      : []

    if (title.length < 8) {
      return res.status(400).json({
        message: 'Tiêu đề tin đăng cần ít nhất 8 ký tự.',
      })
    }

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        message: 'Giá sản phẩm không hợp lệ.',
      })
    }

    if (!category) {
      return res.status(400).json({
        message: 'Vui lòng chọn danh mục.',
      })
    }

    if (!location) {
      return res.status(400).json({
        message: 'Vui lòng chọn khu vực.',
      })
    }

    if (description.length < 10) {
      return res.status(400).json({
        message: 'Mô tả sản phẩm cần ít nhất 10 ký tự.',
      })
    }

    const created = createListing({
      ownerId: user.maNguoiDung,
      sellerName: user.hoTen,
      sellerPhone: user.soDienThoai,
      title,
      price,
      description,
      category,
      location,
      images,
    })

    return res.status(201).json(created)
  },
)

// =====================================================
// 4. XEM CHI TIẾT TIN ĐĂNG
// GET /api/listings/:id
// Người chưa đăng nhập chỉ xem được tin đã duyệt.
// =====================================================

listingsRouter.get('/:id', optionalAuth, (req, res) => {
  const listingId = getListingId(req)

  if (!listingId) {
    return res.status(400).json({
      message: 'Mã tin đăng không hợp lệ.',
    })
  }

  const listing = findListing(listingId)

  if (!listing) {
    return res.status(404).json({
      message: 'Tin đăng không tồn tại.',
    })
  }

  if (listing.status === 'deleted') {
    return res.status(410).json({
      message: 'Tin đăng đã bị xóa.',
    })
  }

  const userId = currentUserId(req)

  if (
    listing.status !== 'approved' &&
    !isOwner(listing, userId)
  ) {
    return res.status(404).json({
      message: 'Tin đăng không tồn tại hoặc chưa được công khai.',
    })
  }

  return res.json(toDetail(listing, userId))
})

// =====================================================
// 5. SỬA TIN ĐĂNG
// PATCH /api/listings/:id
// Chỉ chủ sở hữu mới được sửa.
// =====================================================

listingsRouter.patch(
  '/:id',
  requireAuth,
  (req: AuthenticatedRequest, res) => {
    const listingId = getListingId(req)

    if (!listingId) {
      return res.status(400).json({
        message: 'Mã tin đăng không hợp lệ.',
      })
    }

    const user = req.currentUser

    if (!user) {
      return res.status(401).json({
        message: 'Bạn cần đăng nhập để sửa tin.',
      })
    }

    const listing = findListing(listingId)

    if (!listing) {
      return res.status(404).json({
        message: 'Tin đăng không tồn tại.',
      })
    }

    if (listing.status === 'deleted') {
      return res.status(410).json({
        message: 'Tin đăng đã bị xóa.',
      })
    }

    if (!isOwner(listing, user.maNguoiDung)) {
      return res.status(403).json({
        message: 'Bạn không có quyền sửa tin đăng của người khác.',
      })
    }

    const body = readBody(req)

    const title =
      typeof body.title === 'string'
        ? body.title.trim()
        : undefined

    const description =
      typeof body.description === 'string'
        ? body.description.trim()
        : undefined

    const category =
      typeof body.category === 'string'
        ? body.category.trim()
        : undefined

    const location =
      typeof body.location === 'string'
        ? body.location.trim()
        : undefined

    const price =
      body.price !== undefined
        ? Number(body.price)
        : undefined

    const images = Array.isArray(body.images)
      ? body.images.filter(
          (item): item is string => typeof item === 'string',
        )
      : undefined

    if (title !== undefined && title.length < 8) {
      return res.status(400).json({
        message: 'Tiêu đề tin đăng cần ít nhất 8 ký tự.',
      })
    }

    if (
      price !== undefined &&
      (!Number.isFinite(price) || price < 0)
    ) {
      return res.status(400).json({
        message: 'Giá sản phẩm không hợp lệ.',
      })
    }

    if (
      description !== undefined &&
      description.length < 10
    ) {
      return res.status(400).json({
        message: 'Mô tả sản phẩm cần ít nhất 10 ký tự.',
      })
    }

    if (category !== undefined && !category) {
      return res.status(400).json({
        message: 'Vui lòng chọn danh mục.',
      })
    }

    if (location !== undefined && !location) {
      return res.status(400).json({
        message: 'Vui lòng chọn khu vực.',
      })
    }

    const updated = updateListing(listing.id, {
      title,
      price,
      description,
      category,
      location,
      images,
    })

    return res.json(updated)
  },
)

// =====================================================
// 6. XÓA TIN ĐĂNG
// DELETE /api/listings/:id
// Chỉ chủ sở hữu mới được xóa.
// =====================================================

listingsRouter.delete(
  '/:id',
  requireAuth,
  (req: AuthenticatedRequest, res) => {
    const listingId = getListingId(req)

    if (!listingId) {
      return res.status(400).json({
        message: 'Mã tin đăng không hợp lệ.',
      })
    }

    const user = req.currentUser

    if (!user) {
      return res.status(401).json({
        message: 'Bạn cần đăng nhập để xóa tin.',
      })
    }

    const listing = findListing(listingId)

    if (!listing) {
      return res.status(404).json({
        message: 'Tin đăng không tồn tại.',
      })
    }

    if (listing.status === 'deleted') {
      return res.status(410).json({
        message: 'Tin đăng đã bị xóa.',
      })
    }

    if (!isOwner(listing, user.maNguoiDung)) {
      return res.status(403).json({
        message: 'Bạn không có quyền xóa tin đăng của người khác.',
      })
    }

    softDeleteListing(listing.id)

    return res.json({
      message: 'Đã xóa tin đăng.',
    })
  },
)

// =====================================================
// 7. LƯU TIN YÊU THÍCH
// PUT /api/listings/:id/favorite
// =====================================================

listingsRouter.put(
  '/:id/favorite',
  optionalAuth,
  (req, res) => {
    const userId = currentUserId(req)

    if (!userId) {
      return res.status(401).json({
        message: 'Bạn cần đăng nhập để lưu tin.',
      })
    }

    const listingId = getListingId(req)

    if (!listingId) {
      return res.status(400).json({
        message: 'Mã tin đăng không hợp lệ.',
      })
    }

    const listing = findListing(listingId)

    if (!listing) {
      return res.status(404).json({
        message: 'Tin đăng không tồn tại.',
      })
    }

    if (listing.status === 'deleted') {
      return res.status(410).json({
        message: 'Tin đăng đã bị xóa.',
      })
    }

    if (
      listing.status !== 'approved' &&
      !isOwner(listing, userId)
    ) {
      return res.status(404).json({
        message: 'Tin đăng không tồn tại.',
      })
    }

    setFavorite(userId, listing.id, true)

    return res.json({
      isFavorite: true,
    })
  },
)

// =====================================================
// 8. BỎ LƯU TIN YÊU THÍCH
// DELETE /api/listings/:id/favorite
// =====================================================

listingsRouter.delete(
  '/:id/favorite',
  optionalAuth,
  (req, res) => {
    const userId = currentUserId(req)

    if (!userId) {
      return res.status(401).json({
        message: 'Bạn cần đăng nhập để lưu tin.',
      })
    }

    const listingId = getListingId(req)

    if (!listingId) {
      return res.status(400).json({
        message: 'Mã tin đăng không hợp lệ.',
      })
    }

    setFavorite(userId, listingId, false)

    return res.json({
      isFavorite: false,
    })
  },
)

// =====================================================
// 9. LIÊN HỆ NGƯỜI ĐĂNG TIN
// POST /api/listings/:id/contact
// =====================================================

listingsRouter.post('/:id/contact', (req, res) => {
  const listingId = getListingId(req)

  if (!listingId) {
    return res.status(400).json({
      message: 'Mã tin đăng không hợp lệ.',
    })
  }

  const listing = findListing(listingId)

  if (!listing || listing.status !== 'approved') {
    return res.status(404).json({
      message: 'Tin đăng không tồn tại.',
    })
  }

  const body = readBody(req)

  const name =
    typeof body.name === 'string' ? body.name.trim() : ''

  const phone =
    typeof body.phone === 'string' ? body.phone.trim() : ''

  const message =
    typeof body.message === 'string'
      ? body.message.trim()
      : ''

  if (name.length < 2) {
    return res.status(400).json({
      message: 'Vui lòng nhập tên (ít nhất 2 ký tự).',
    })
  }

  if (!/^[0-9+\s.-]{8,15}$/.test(phone)) {
    return res.status(400).json({
      message: 'Số điện thoại không hợp lệ.',
    })
  }

  if (message.length < 10) {
    return res.status(400).json({
      message: 'Nội dung liên hệ cần ít nhất 10 ký tự.',
    })
  }

  const record = addContact({
    listingId: listing.id,
    name,
    phone,
    message,
  })

  return res.status(201).json({
    id: record.id,
  })
})

// =====================================================
// 10. BÁO CÁO TIN ĐĂNG
// POST /api/listings/:id/report
// Có thể báo cáo khi đã đăng nhập hoặc chưa đăng nhập.
// =====================================================

listingsRouter.post(
  '/:id/report',
  optionalAuth,
  (req, res) => {
    const listingId = getListingId(req)

    if (!listingId) {
      return res.status(400).json({
        message: 'Mã tin đăng không hợp lệ.',
      })
    }

    const listing = findListing(listingId)

    if (!listing || listing.status !== 'approved') {
      return res.status(404).json({
        message: 'Tin đăng không tồn tại.',
      })
    }

    const body = readBody(req)

    const reason =
      typeof body.reason === 'string'
        ? body.reason.trim()
        : ''

    if (reason.length < 5) {
      return res.status(400).json({
        message: 'Vui lòng nhập lý do báo cáo (ít nhất 5 ký tự).',
      })
    }

    const report = addReport({
      listingId: listing.id,
      reporterId: currentUserId(req),
      reason,
    })

    return res.status(201).json({
      id: report.id,
      status: report.status,
    })
  },
)
