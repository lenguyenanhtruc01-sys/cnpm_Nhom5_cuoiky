import { Router, type Request } from 'express'
import {
  requireAuth,
  resolveCurrentUser,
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

function currentUserId(req: Request): string | null {
  return resolveCurrentUser(req)?.maNguoiDung ?? null
}

function readBody(req: Request): Record<string, unknown> {
  return (req.body ?? {}) as Record<string, unknown>
}

// Danh sách tin cho trang chủ
listingsRouter.get('/', (_req, res) => {
  res.json({ items: listListings() })
})

// Danh sách tin của người dùng đang đăng nhập (phục vụ module Tin của tôi - Túc)
listingsRouter.get('/mine', requireAuth, (req: AuthenticatedRequest, res) => {
  return res.json({ items: listMyListings(req.currentUser!.maNguoiDung) })
})

// Đăng tin mới (mặc định trạng thái pending - chờ quản trị viên duyệt)
listingsRouter.post('/', requireAuth, (req: AuthenticatedRequest, res) => {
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
    return res
      .status(400)
      .json({ message: 'Tiêu đề tin đăng cần ít nhất 8 ký tự.' })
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
    return res
      .status(400)
      .json({ message: 'Mô tả sản phẩm cần ít nhất 10 ký tự.' })
  }

  const user = req.currentUser!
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
})

listingsRouter.get('/:id', (req, res) => {
  const listing = findListing(req.params.id)
  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }
  const user = currentUserId(req)
  if (listing.status !== 'approved' && !isOwner(listing, user)) {
    return res
      .status(404)
      .json({ message: 'Tin đăng không tồn tại hoặc chưa được công khai.' })
  }
  return res.json(toDetail(listing, user))
})

listingsRouter.patch('/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const listingId = req.params.id

  if (typeof listingId !== 'string') {
     return res.status(400).json({ message: 'Mã tin đăng không hợp       lệ.' })
}

  const listing = findListing(listingId)

  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }
  if (!isOwner(listing, req.currentUser!.maNguoiDung)) {
    return res
      .status(403)
      .json({ message: 'Bạn không có quyền sửa tin đăng của người khác.' })
  }

  const body = readBody(req)
  const title =
    typeof body.title === 'string' ? body.title.trim() : undefined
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
    return res
      .status(400)
      .json({ message: 'Tiêu đề tin đăng cần ít nhất 8 ký tự.' })
  }
  if (price !== undefined && (!Number.isFinite(price) || price < 0)) {
    return res.status(400).json({ message: 'Giá sản phẩm không hợp lệ.' })
  }
  if (description !== undefined && description.length < 10) {
    return res
      .status(400)
      .json({ message: 'Mô tả sản phẩm cần ít nhất 10 ký tự.' })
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
})

listingsRouter.delete('/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const listingId = req.params.id

  if (typeof listingId !== 'string') {
    return res.status(400).json({ message: 'Mã tin đăng không hợp lệ.' })
}

  const listing = findListing(listingId)

  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }
  if (!isOwner(listing, req.currentUser!.maNguoiDung)) {
    return res
      .status(403)
      .json({ message: 'Bạn không có quyền xóa tin đăng của người khác.' })
  }

  softDeleteListing(listing.id)
  return res.json({ message: 'Đã xóa tin đăng.' })
})

listingsRouter.put('/:id/favorite', (req, res) => {
  const user = currentUserId(req)
  if (!user) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để lưu tin.' })
  }
  const listing = findListing(req.params.id)
  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }
  if (listing.status !== 'approved' && !isOwner(listing, user)) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  setFavorite(user, listing.id, true)
  return res.json({ isFavorite: true })
})

listingsRouter.delete('/:id/favorite', (req, res) => {
  const user = currentUserId(req)
  if (!user) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để lưu tin.' })
  }
  setFavorite(user, req.params.id, false)
  return res.json({ isFavorite: false })
})

listingsRouter.post('/:id/contact', (req, res) => {
  const listing = findListing(req.params.id)
  if (!listing || listing.status !== 'approved') {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  const body = readBody(req)
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''

  if (name.length < 2) {
    return res
      .status(400)
      .json({ message: 'Vui lòng nhập tên (ít nhất 2 ký tự).' })
  }
  if (!/^[0-9+\s.-]{8,15}$/.test(phone)) {
    return res.status(400).json({ message: 'Số điện thoại không hợp lệ.' })
  }
  if (message.length < 10) {
    return res
      .status(400)
      .json({ message: 'Nội dung liên hệ cần ít nhất 10 ký tự.' })
  }

  const record = addContact({ listingId: listing.id, name, phone, message })
  return res.status(201).json({ id: record.id })
})

listingsRouter.post('/:id/report', (req, res) => {
  const listing = findListing(req.params.id)
  if (!listing || listing.status !== 'approved') {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  const body = readBody(req)
  const reason = typeof body.reason === 'string' ? body.reason.trim() : ''
  if (reason.length < 5) {
    return res
      .status(400)
      .json({ message: 'Vui lòng nhập lý do báo cáo (ít nhất 5 ký tự).' })
  }
  const report = addReport({
    listingId: listing.id,
    reporterId: currentUserId(req),
    reason,
  })
  return res.status(201).json({ id: report.id, status: report.status })
})
