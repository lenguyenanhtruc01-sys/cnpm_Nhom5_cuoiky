
import type { NextFunction, Request, Response } from 'express'
import { verifyToken } from './crypto.ts'
import { findUserById, type NguoiDung } from './store.ts'

export interface AuthenticatedRequest extends Request {
  currentUser?: NguoiDung
}

export async function resolveCurrentUser(
  req: Request,
): Promise<NguoiDung | null> {
  const authHeader = req.header('authorization')

  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim()
    const payload = verifyToken(token)

    if (!payload) return null

    return (await findUserById(payload.sub)) ?? null
  }

  // Header demo chỉ được hỗ trợ ngoài môi trường production.
  if (process.env.NODE_ENV !== 'production') {
    const demoUserId = req.header('x-demo-user')

    if (demoUserId?.trim()) {
      const id = demoUserId.trim()
      const existingUser = await findUserById(id)

      if (existingUser) return existingUser

      return {
        maNguoiDung: id,
        hoTen: `Người dùng ${id}`,
        email: `${id}@danangmarket.local`,
        soDienThoai: null,
        matKhauBam: '',
        vaiTro: 'nguoi_dung',
        trangThai: 'hoat_dong',
        ngayTao: new Date().toISOString(),
      }
    }
  }

  return null
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await resolveCurrentUser(req)

    if (!user) {
      res.status(401).json({
        message: 'Bạn cần đăng nhập để thực hiện thao tác này.',
      })
      return
    }

    if (user.trangThai === 'bi_khoa') {
      res.status(403).json({
        message: 'Tài khoản của bạn đã bị khóa.',
      })
      return
    }

    ;(req as AuthenticatedRequest).currentUser = user
    next()
  } catch (error) {
    next(error)
  }
}

export async function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await resolveCurrentUser(req)
    const authHeader = req.header('authorization')

    if (
      authHeader &&
      authHeader.toLowerCase().startsWith('bearer ') &&
      !user
    ) {
      res.status(401).json({
        message: 'Phiên đăng nhập không hợp lệ.',
      })
      return
    }

    if (user?.trangThai === 'bi_khoa') {
      res.status(403).json({
        message: 'Tài khoản của bạn đã bị khóa.',
      })
      return
    }

    if (user) {
      ;(req as AuthenticatedRequest).currentUser = user
    }

    next()
  } catch (error) {
    next(error)
  }
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  await requireAuth(req, res, () => {
    const user = (req as AuthenticatedRequest).currentUser

    if (user?.vaiTro !== 'quan_tri_vien') {
      res.status(403).json({
        message: 'Chỉ quản trị viên mới có quyền thực hiện thao tác này.',
      })
      return
    }

    next()
  })
}
