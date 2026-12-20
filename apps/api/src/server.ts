import 'dotenv/config'
import express, { type NextFunction, type Request, type Response } from 'express'
import { app as baseApp } from './app.ts'

const PORT = Number(process.env.SERVER_PORT ?? process.env.PORT ?? 3001)
const HOST = process.env.HOST ?? '0.0.0.0'
const NODE_ENV = process.env.NODE_ENV ?? 'development'

const app = express()

// --- CORS cho dev (Vite proxy cũng ok, nhưng thêm để gọi trực tiếp từ :5173) ---
app.use((req, res, next) => {
  const origin = req.header('origin')
  const allowedOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  const allowed =
    !origin ||
    (NODE_ENV !== 'production' &&
      /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) ||
    (NODE_ENV === 'production' && allowedOrigins.includes(origin))

  if (allowed && origin) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
  }
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  )
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, x-demo-user',
  )

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }
  next()
})

// --- Request logging gọn ---
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const ms = Date.now() - start
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`,
    )
  })
  next()
})

// --- Body parser (nếu app.ts chưa có) ---
app.use(express.json({ limit: '1mb' }))

// --- Gắn toàn bộ routes hiện có từ app.ts (health, listings, ...) ---
app.use(baseApp)

// --- 404 fallback ---
app.use((req, res) => {
  res.status(404).json({
    message: `Không tìm thấy đường dẫn: ${req.method} ${req.originalUrl}`,
  })
})

// --- Error handler cuối cùng ---
app.use(
  (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[error]', err)
    if (res.headersSent) return
    const message =
      err instanceof Error ? err.message : 'Lỗi máy chủ không xác định'
    res.status(500).json({ message })
  },
)

// --- Khởi động server ---
const server = app.listen(PORT, HOST, () => {
  console.log(
    `API đang chạy tại http://localhost:${PORT} (env: ${NODE_ENV})`,
  )
})

// --- Graceful shutdown ---
function shutdown(signal: string) {
  console.log(`\n${signal} nhận được, đang tắt server…`)
  server.close((err) => {
    if (err) {
      console.error('Lỗi khi đóng server:', err)
      process.exit(1)
    }
    process.exit(0)
  })
  // Cưỡng bức tắt sau 5 giây nếu còn connection treo
  setTimeout(() => process.exit(1), 5000).unref()
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

export { app, server }