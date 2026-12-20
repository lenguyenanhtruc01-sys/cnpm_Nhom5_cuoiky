import { randomUUID } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Router } from 'express'
import { requireAuth } from '../auth/middleware.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads')

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

const MAX_BYTES = 5 * 1024 * 1024 // 5MB

export const uploadsRouter = Router()

uploadsRouter.post('/', requireAuth, (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl.trim() : ''

  const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl,
  )
  if (!match) {
    return res.status(400).json({
      message:
        'Dữ liệu ảnh không hợp lệ. Vui lòng gửi dataUrl dạng base64 (png, jpg, webp, gif).',
    })
  }

  const mime = match[1]!.toLowerCase()
  const ext = ALLOWED_MIME_EXT[mime]
  if (!ext) {
    return res.status(400).json({
      message: 'Định dạng ảnh không được hỗ trợ (chỉ nhận jpg, png, webp, gif).',
    })
  }

  const buffer = Buffer.from(match[2]!, 'base64')
  if (buffer.length === 0 || buffer.length > MAX_BYTES) {
    return res
      .status(400)
      .json({ message: 'Kích thước ảnh phải lớn hơn 0 và tối đa 5MB.' })
  }

  const signatures: Record<string, number[]> = {
    'image/jpeg': [0xff, 0xd8, 0xff],
    'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    'image/webp': [0x52, 0x49, 0x46, 0x46],
    'image/gif': [0x47, 0x49, 0x46, 0x38],
  }
  const signature = signatures[mime]
  if (
    !signature ||
    signature.length > buffer.length ||
    signature.some((byte, index) => buffer[index] !== byte)
  ) {
    return res.status(400).json({
      message: 'Nội dung tệp không khớp với định dạng ảnh đã khai báo.',
    })
  }

  mkdirSync(UPLOADS_DIR, { recursive: true })
  const fileName = `${randomUUID()}.${ext}`
  writeFileSync(path.join(UPLOADS_DIR, fileName), buffer)

  // Trả về đường dẫn /api/uploads/... để Vite proxy (/api -> 3001) phục vụ trực tiếp
  return res.status(201).json({
    fileName,
    url: `/api/uploads/${fileName}`,
  })
})
