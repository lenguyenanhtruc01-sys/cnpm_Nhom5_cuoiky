import type { NextFunction, Request, Response } from 'express'
import { verifyToken } from './crypto.ts'
import { findUserById, type NguoiDung } from './store.ts'

export interface AuthenticatedRequest extends Request {
  currentUser?: NguoiDung
}

export function resolveCurrentUser(req: Request): NguoiDung | null {
  const authHeader = req.header('authorization')
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim()
    const payload = verifyToken(token)
    if (payload) {
      return findUserById(payload.sub) ?? null
    }
    return null
  }

  // Giữ tương thích với header x-demo-user dùng trong các test cũ
  const demoUserId = req.header('x-demo-user')
  if (demoUserId && demoUserId.trim().length > 0) {
    const id = demoUserId.trim()
    return (
      findUserById(id) ?? {
        maNguoiDung: id,
        hoTen: `Người dùng ${id}`,
        email: `${id}@danangmarket.local`,
        soDienThoai: null,
        matKhauBam: '',
        vaiTro: 'nguoi_dung',
        trangThai: 'hoat_dong',
        ngayTao: new Date().toISOString(),
      }
    )
  }

  return null
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const user = resolveCurrentUser(req)
  if (!user) {
    return res
      .status(401)
      .json({ message: 'Bạn cần đăng nhập để thực hiện thao tác này.' })
  }
  if (user.trangThai === 'bi_khoa') {
    return res.status(403).json({ message: 'Tài khoản của bạn đã bị khóa.' })
  }
  req.currentUser = user
  return next()
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  return requireAuth(req, res, () => {
    if (req.currentUser?.vaiTro !== 'quan_tri_vien') {
      return res
        .status(403)
        .json({ message: 'Chỉ quản trị viên mới có quyền thực hiện thao tác này.' })
    }
    return next()
  })
}
