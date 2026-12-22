import { Router, type Request } from 'express'
import {
  optionalAuth,
  requireAuth,
  type AuthenticatedRequest,
} from '../auth/middleware.ts'
import {
  pgAddContact,
  pgAddReport,
  pgCreateListing,
  pgFindListing,
  pgListListings,
  pgListMyContacts,
  pgListMyListings,
  pgSetFavorite,
  pgSoftDeleteListing,
  pgToDetail,
  pgUpdateListing,
} from './pg-store.ts'
import {
  addContact,
  addReport,
  createListing,
  findListing,
  isOwner,
  listListings,
  listMyContacts,
  listMyListings,
  setFavorite,
  softDeleteListing,
  toDetail,
  updateListing,
} from './store.ts'

export const listingsRouter = Router()

const useMemoryStore = () => process.env.NODE_ENV === 'test'

function currentUserId(req: Request): string | null {
  return (req as AuthenticatedRequest).currentUser?.maNguoiDung ?? null
}

function getListingId(req: Request): string | null {
  const id = req.params.id
  if (typeof id !== 'string' || !id.trim()) return null
  return id.trim()
}

function readBody(req: Request): Record<string, unknown> {
  return (req.body ?? {}) as Record<string, unknown>
}

// 1. DANH SÁCH TIN ĐĂNG (GET /api/listings)
listingsRouter.get('/', async (req, res) => {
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

  const query = {
    keyword: readText('keyword'),
    category: readText('category'),
    subcategory: readText('subcategory'),
    location: readText('location'),
    minPrice,
    maxPrice,
    sort: (typeof sort === 'string' ? sort : 'newest') as
      | 'newest'
      | 'oldest'
      | 'price_asc'
      | 'price_desc',
    page,
    pageSize,
  }

  if (useMemoryStore()) {
    return res.json(listListings(query))
  }
  return res.json(await pgListListings(query))
})

// 2. DANH SÁCH TIN CỦA TÔI (GET /api/listings/mine)
listingsRouter.get('/mine', requireAuth, async (req: AuthenticatedRequest, res) => {
  const user = req.currentUser
  if (!user) {
    return res.status(401).json({
      message: 'Bạn cần đăng nhập để xem tin của mình.',
    })
  }

  if (useMemoryStore()) {
    return res.json({ items: listMyListings(user.maNguoiDung) })
  }
  return res.json({ items: await pgListMyListings(user.maNguoiDung) })
})

// 2b. TIN NHẮN TỪ NGƯỜI MUA (GET /api/listings/contacts/mine)
listingsRouter.get(
  '/contacts/mine',
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    const user = req.currentUser
    if (!user) {
      return res.status(401).json({
        message: 'Bạn cần đăng nhập để xem tin nhắn từ người mua.',
      })
    }

    if (useMemoryStore()) {
      return res.json({ items: listMyContacts(user.maNguoiDung) })
    }
    return res.json({ items: await pgListMyContacts(user.maNguoiDung) })
  },
)

// 3. ĐĂNG TIN MỚI (POST /api/listings)
listingsRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  const user = req.currentUser
  if (!user) {
    return res.status(401).json({
      message: 'Bạn cần đăng nhập để đăng tin.',
    })
  }

  const body = readBody(req)
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const description =
    typeof body.description === 'string' ? body.description.trim() : ''
  const category = typeof body.category === 'string' ? body.category.trim() : ''
  const location = typeof body.location === 'string' ? body.location.trim() : ''
  const price = Number(body.price)
  const images = Array.isArray(body.images)
    ? body.images.filter((item): item is string => typeof item === 'string')
    : []

  if (title.length < 8) {
    return res.status(400).json({
      message: 'Tiêu đề tin đăng cần ít nhất 8 ký tự.',
    })
  }
  if (!Number.isFinite(price) || price < 0) {
    return res.status(400).json({ message: 'Giá sản phẩm không hợp lệ.' })
  }
  if (!category) {
    return res.status(400).json({ message: 'Vui lòng chọn danh mục.' })
  }
  if (!location) {
    return res.status(400).json({ message: 'Vui lòng chọn khu vực.' })
  }
  if (description.length < 10) {
    return res.status(400).json({
      message: 'Mô tả sản phẩm cần ít nhất 10 ký tự.',
    })
  }

  const payload = {
    ownerId: user.maNguoiDung,
    sellerName: user.hoTen,
    sellerPhone: user.soDienThoai,
    title,
    price,
    description,
    category,
    location,
    images,
  }

  if (useMemoryStore()) {
    return res.status(201).json(createListing(payload))
  }
  return res.status(201).json(await pgCreateListing(payload))
})

// 4. XEM CHI TIẾT TIN ĐĂNG (GET /api/listings/:id)
listingsRouter.get('/:id', optionalAuth, async (req, res) => {
  const listingId = getListingId(req)
  if (!listingId) {
    return res.status(400).json({ message: 'Mã tin đăng không hợp lệ.' })
  }

  const listing = useMemoryStore()
    ? findListing(listingId)
    : await pgFindListing(listingId)

  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }

  const userId = currentUserId(req)
  if (listing.status !== 'approved' && !isOwner(listing, userId)) {
    return res.status(404).json({
      message: 'Tin đăng không tồn tại hoặc chưa được công khai.',
    })
  }

  if (useMemoryStore()) {
    return res.json(toDetail(listing, userId))
  }
  return res.json(await pgToDetail(listing, userId))
})

// 5. SỬA TIN ĐĂNG (PATCH /api/listings/:id)
listingsRouter.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  const listingId = getListingId(req)
  if (!listingId) {
    return res.status(400).json({ message: 'Mã tin đăng không hợp lệ.' })
  }

  const user = req.currentUser
  if (!user) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để sửa tin.' })
  }

  const listing = useMemoryStore()
    ? findListing(listingId)
    : await pgFindListing(listingId)

  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }
  if (!isOwner(listing, user.maNguoiDung)) {
    return res.status(403).json({
      message: 'Bạn không có quyền sửa tin đăng của người khác.',
    })
  }

  const body = readBody(req)
  const title = typeof body.title === 'string' ? body.title.trim() : undefined
  const description =
    typeof body.description === 'string' ? body.description.trim() : undefined
  const category =
    typeof body.category === 'string' ? body.category.trim() : undefined
  const location =
    typeof body.location === 'string' ? body.location.trim() : undefined
  const price = body.price !== undefined ? Number(body.price) : undefined
  const images = Array.isArray(body.images)
    ? body.images.filter((item): item is string => typeof item === 'string')
    : undefined

  if (title !== undefined && title.length < 8) {
    return res.status(400).json({
      message: 'Tiêu đề tin đăng cần ít nhất 8 ký tự.',
    })
  }
  if (price !== undefined && (!Number.isFinite(price) || price < 0)) {
    return res.status(400).json({ message: 'Giá sản phẩm không hợp lệ.' })
  }
  if (description !== undefined && description.length < 10) {
    return res.status(400).json({
      message: 'Mô tả sản phẩm cần ít nhất 10 ký tự.',
    })
  }
  if (category !== undefined && !category) {
    return res.status(400).json({ message: 'Vui lòng chọn danh mục.' })
  }
  if (location !== undefined && !location) {
    return res.status(400).json({ message: 'Vui lòng chọn khu vực.' })
  }

  const patch = { title, price, description, category, location, images }
  const updated = useMemoryStore()
    ? updateListing(listing.id, patch)
    : await pgUpdateListing(listing.id, patch)

  return res.json(updated)
})

// 6. XÓA TIN ĐĂNG (DELETE /api/listings/:id)
listingsRouter.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  const listingId = getListingId(req)
  if (!listingId) {
    return res.status(400).json({ message: 'Mã tin đăng không hợp lệ.' })
  }

  const user = req.currentUser
  if (!user) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để xóa tin.' })
  }

  const listing = useMemoryStore()
    ? findListing(listingId)
    : await pgFindListing(listingId)

  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }
  if (!isOwner(listing, user.maNguoiDung)) {
    return res.status(403).json({
      message: 'Bạn không có quyền xóa tin đăng của người khác.',
    })
  }

  if (useMemoryStore()) {
    softDeleteListing(listing.id)
  } else {
    await pgSoftDeleteListing(listing.id)
  }

  return res.json({ message: 'Đã xóa tin đăng.' })
})

// 7. LƯU TIN YÊU THÍCH (PUT /api/listings/:id/favorite)
listingsRouter.put('/:id/favorite', optionalAuth, async (req, res) => {
  const userId = currentUserId(req)
  if (!userId) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để lưu tin.' })
  }

  const listingId = getListingId(req)
  if (!listingId) {
    return res.status(400).json({ message: 'Mã tin đăng không hợp lệ.' })
  }

  const listing = useMemoryStore()
    ? findListing(listingId)
    : await pgFindListing(listingId)

  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }
  if (listing.status !== 'approved' && !isOwner(listing, userId)) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }

  if (useMemoryStore()) {
    setFavorite(userId, listing.id, true)
  } else {
    await pgSetFavorite(userId, listing.id, true)
  }

  return res.json({ isFavorite: true })
})

// 8. BỎ LƯU TIN YÊU THÍCH (DELETE /api/listings/:id/favorite)
listingsRouter.delete('/:id/favorite', optionalAuth, async (req, res) => {
  const userId = currentUserId(req)
  if (!userId) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để lưu tin.' })
  }

  const listingId = getListingId(req)
  if (!listingId) {
    return res.status(400).json({ message: 'Mã tin đăng không hợp lệ.' })
  }

  if (useMemoryStore()) {
    setFavorite(userId, listingId, false)
  } else {
    await pgSetFavorite(userId, listingId, false)
  }

  return res.json({ isFavorite: false })
})

// 9. LIÊN HỆ NGƯỜI ĐĂNG TIN (POST /api/listings/:id/contact)
listingsRouter.post('/:id/contact', async (req, res) => {
  const listingId = getListingId(req)
  if (!listingId) {
    return res.status(400).json({ message: 'Mã tin đăng không hợp lệ.' })
  }

  const listing = useMemoryStore()
    ? findListing(listingId)
    : await pgFindListing(listingId)

  if (!listing || listing.status !== 'approved') {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }

  const body = readBody(req)
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''

  if (name.length < 2) {
    return res.status(400).json({
      message: 'Vui lòng nhập tên (ít nhất 2 ký tự).',
    })
  }
  if (!/^[0-9+\s.-]{8,15}$/.test(phone)) {
    return res.status(400).json({ message: 'Số điện thoại không hợp lệ.' })
  }
  if (message.length < 10) {
    return res.status(400).json({
      message: 'Nội dung liên hệ cần ít nhất 10 ký tự.',
    })
  }

  const record = useMemoryStore()
    ? addContact({ listingId: listing.id, name, phone, message })
    : await pgAddContact({ listingId: listing.id, name, phone, message })

  return res.status(201).json({ id: record.id })
})

// 10. BÁO CÁO TIN ĐĂNG (POST /api/listings/:id/report)
listingsRouter.post('/:id/report', optionalAuth, async (req, res) => {
  const listingId = getListingId(req)
  if (!listingId) {
    return res.status(400).json({ message: 'Mã tin đăng không hợp lệ.' })
  }

  const listing = useMemoryStore()
    ? findListing(listingId)
    : await pgFindListing(listingId)

  if (!listing || listing.status !== 'approved') {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }

  const body = readBody(req)
  const reason = typeof body.reason === 'string' ? body.reason.trim() : ''
  if (reason.length < 5) {
    return res.status(400).json({
      message: 'Vui lòng nhập lý do báo cáo (ít nhất 5 ký tự).',
    })
  }

  const payload = {
    listingId: listing.id,
    reporterId: currentUserId(req),
    reason,
  }
  const report = useMemoryStore()
    ? addReport(payload)
    : await pgAddReport(payload)

  return res.status(201).json({ id: report.id, status: report.status })
})
