import { Router } from 'express'
import { hashPassword, signToken, verifyPassword } from './crypto.ts'
import { requireAuth, type AuthenticatedRequest } from './middleware.ts'
import {
  createUser,
  findUserByEmail,
  toPublicUser,
  updateUser,
} from './store.ts'

export const authRouter = Router()

function readString(body: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = body[key]
    if (typeof value === 'string') return value.trim()
  }
  return ''
}

authRouter.post('/register', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const hoTen = readString(body, 'hoTen', 'fullName')
  const email = readString(body, 'email').toLowerCase()
  const soDienThoai = readString(body, 'soDienThoai', 'phone')
  const matKhau = readString(body, 'matKhau', 'password')

  if (hoTen.length < 2) {
    return res
      .status(400)
      .json({ message: 'Họ và tên phải có ít nhất 2 ký tự.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Email không hợp lệ.' })
  }
  if (soDienThoai && !/^[0-9+\s.-]{8,15}$/.test(soDienThoai)) {
    return res.status(400).json({ message: 'Số điện thoại không hợp lệ.' })
  }
  if (matKhau.length < 8) {
    return res
      .status(400)
      .json({ message: 'Mật khẩu phải có ít nhất 8 ký tự.' })
  }
  if (findUserByEmail(email)) {
    return res.status(409).json({ message: 'Email này đã được đăng ký.' })
  }

  const user = createUser({
    hoTen,
    email,
    soDienThoai: soDienThoai || null,
    matKhauBam: hashPassword(matKhau),
  })
  const token = signToken({
    sub: user.maNguoiDung,
    email: user.email,
    vaiTro: user.vaiTro,
  })

  return res.status(201).json({ token, user: toPublicUser(user) })
})

authRouter.post('/login', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const email = readString(body, 'email').toLowerCase()
  const matKhau = readString(body, 'matKhau', 'password')

  if (!email || !matKhau) {
    return res
      .status(400)
      .json({ message: 'Vui lòng nhập đầy đủ email và mật khẩu.' })
  }

  const user = findUserByEmail(email)
  if (!user || !verifyPassword(matKhau, user.matKhauBam)) {
    return res
      .status(401)
      .json({ message: 'Email hoặc mật khẩu không chính xác.' })
  }
  if (user.trangThai === 'bi_khoa') {
    return res.status(403).json({ message: 'Tài khoản đã bị khóa.' })
  }

  const token = signToken({
    sub: user.maNguoiDung,
    email: user.email,
    vaiTro: user.vaiTro,
  })
  return res.json({ token, user: toPublicUser(user) })
})

authRouter.post('/logout', (_req, res) => {
  return res.json({ message: 'Đã đăng xuất thành công.' })
})

authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  return res.json({ user: toPublicUser(req.currentUser!) })
})

authRouter.patch('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const hoTen = readString(body, 'hoTen', 'fullName')
  const soDienThoai = readString(body, 'soDienThoai', 'phone')

  if (hoTen && hoTen.length < 2) {
    return res
      .status(400)
      .json({ message: 'Họ và tên phải có ít nhất 2 ký tự.' })
  }
  if (soDienThoai && !/^[0-9+\s.-]{8,15}$/.test(soDienThoai)) {
    return res.status(400).json({ message: 'Số điện thoại không hợp lệ.' })
  }

  const updated = updateUser(req.currentUser!.maNguoiDung, {
    hoTen: hoTen || undefined,
    soDienThoai:
      body.soDienThoai !== undefined || body.phone !== undefined
        ? soDienThoai || null
        : undefined,
  })

  return res.json({ user: toPublicUser(updated!) })
})
