import { Router, type Request } from 'express'
import {
  addContact,
  findListing,
  isOwner,
  listListings,
  setFavorite,
  toDetail,
} from './store.ts'

export const listingsRouter = Router()

function currentUser(req: Request): string | null {
  const raw = req.header('x-demo-user')
  return raw && raw.trim().length > 0 ? raw.trim() : null
}

function readBody(req: Request): Record<string, unknown> {
  return (req.body ?? {}) as Record<string, unknown>
}

// Danh sách tin cho trang chủ
listingsRouter.get('/', (_req, res) => {
  res.json({ items: listListings() })
})

listingsRouter.get('/:id', (req, res) => {
  const listing = findListing(req.params.id)
  if (!listing) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }
  if (listing.status === 'deleted') {
    return res.status(410).json({ message: 'Tin đăng đã bị xóa.' })
  }
  const user = currentUser(req)
  if (listing.status !== 'approved' && !isOwner(listing, user)) {
    return res
      .status(404)
      .json({ message: 'Tin đăng không tồn tại hoặc chưa được công khai.' })
  }
  return res.json(toDetail(listing, user))
})

listingsRouter.put('/:id/favorite', (req, res) => {
  const user = currentUser(req)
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
  const user = currentUser(req)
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