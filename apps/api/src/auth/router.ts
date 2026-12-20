
import { createHash, randomInt, timingSafeEqual } from 'node:crypto'
import { Router } from 'express'
import { hashPassword, signToken, verifyPassword } from './crypto.ts'
import { requireAuth, type AuthenticatedRequest } from './middleware.ts'
import {
  createUser,
  findUserByEmail,
  toPublicUser,
  updateUser,
  updateUserPassword,
} from './store.ts'

export const authRouter = Router()

const resetRequests = new Map<string, { otpHash: string; expiry: number }>()
const RESET_OTP_VALIDITY = 5 * 60 * 1000

function timingSafeEqualOtp(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  )
}

function readString(body: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = body[key]
    if (typeof value === 'string') return value.trim()
  }
  return ''
}

authRouter.post('/register', async (req, res, next) => {
  try {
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

    const existingUser = await findUserByEmail(email)
    if (existingUser) {
      return res.status(409).json({ message: 'Email này đã được đăng ký.' })
    }

    const user = await createUser({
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
  } catch (error) {
    // Phòng trường hợp hai yêu cầu đăng ký cùng một email đồng thời.
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '23505'
    ) {
      return res.status(409).json({ message: 'Email này đã được đăng ký.' })
    }

    return next(error)
  }
})

authRouter.post('/login', async (req, res, next) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>
    const email = readString(body, 'email').toLowerCase()
    const matKhau = readString(body, 'matKhau', 'password')

    if (!email || !matKhau) {
      return res
        .status(400)
        .json({ message: 'Vui lòng nhập đầy đủ email và mật khẩu.' })
    }

    const user = await findUserByEmail(email)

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
  } catch (error) {
    return next(error)
  }
})

authRouter.post('/logout', (_req, res) => {
  return res.json({ message: 'Đã đăng xuất thành công.' })
})

authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  return res.json({ user: toPublicUser(req.currentUser!) })
})

authRouter.patch('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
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

    const updated = await updateUser(req.currentUser!.maNguoiDung, {
      hoTen: hoTen || undefined,
      soDienThoai:
        body.soDienThoai !== undefined || body.phone !== undefined
          ? soDienThoai || null
          : undefined,
    })

    if (!updated) {
      return res.status(404).json({ message: 'Không tìm thấy tài khoản.' })
    }

    return res.json({ user: toPublicUser(updated) })
  } catch (error) {
    return next(error)
  }
})

authRouter.post('/forgot-password', async (req, res, next) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>
    const email = readString(body, 'email').toLowerCase()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: 'Email không hợp lệ.',
      })
    }

    const user = await findUserByEmail(email)

    if (!user) {
      return res.status(200).json({
        message: 'Nếu tài khoản tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi.',
      })
    }

    const otp = String(randomInt(100000, 1000000))
    resetRequests.set(email, {
      otpHash: createHash('sha256').update(otp).digest('hex'),
      expiry: Date.now() + RESET_OTP_VALIDITY,
    })

    // Khi chưa cấu hình nhà cung cấp email, không trả OTP qua API.
    // Ở môi trường demo, OTP có thể được ghi ra log server để kiểm thử nội bộ.
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[Password reset] OTP ${email}: ${otp}`)
    }
    return res.json({
      message: 'Nếu tài khoản tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi.',
    })
  } catch (error) {
    return next(error)
  }
})

authRouter.post('/reset-password', async (req, res, next) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>

    const email = readString(body, 'email').toLowerCase()
    const otp = readString(body, 'otp')
    const matKhauMoi = readString(body, 'matKhauMoi', 'newPassword')

    if (!email || !otp || !matKhauMoi) {
      return res.status(400).json({
        message: 'Vui lòng nhập đầy đủ thông tin.',
      })
    }

    if (matKhauMoi.length < 8) {
      return res.status(400).json({
        message: 'Mật khẩu mới phải có ít nhất 8 ký tự.',
      })
    }

    const request = resetRequests.get(email)

    if (!request || Date.now() > request.expiry) {
      resetRequests.delete(email)

      return res.status(400).json({
        message: 'Mã OTP đã hết hạn hoặc chưa được yêu cầu.',
      })
    }

    const otpHash = createHash('sha256').update(otp).digest('hex')
    if (
      otpHash.length !== request.otpHash.length ||
      !timingSafeEqualOtp(otpHash, request.otpHash)
    ) {
      return res.status(400).json({
        message: 'Mã OTP không chính xác.',
      })
    }

    const updated = await updateUserPassword(email, hashPassword(matKhauMoi))

    if (!updated) {
      resetRequests.delete(email)

      return res.status(404).json({
        message: 'Không tìm thấy tài khoản.',
      })
    }

    resetRequests.delete(email)

    return res.json({
      message: 'Đặt lại mật khẩu thành công.',
    })
  } catch (error) {
    return next(error)
  }
})
