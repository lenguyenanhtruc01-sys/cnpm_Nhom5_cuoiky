import express from 'express'
import { checkDatabaseConnection } from './db.ts'
import { adminRouter } from './admin/router.ts'
import { authRouter } from './auth/router.ts'
import { listingsRouter } from './listings/router.ts'
import { DANH_MUC_MAC_DINH } from './listings/store.ts'
import { UPLOADS_DIR, uploadsRouter } from './uploads/router.ts'

export const app = express()

app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/health/db', async (_req, res) => {
  try {
    const database = await checkDatabaseConnection()

    res.json({
      status: 'ok',
      message: 'Kết nối PostgreSQL thành công',
      database: database?.database,
      username: database?.username,
    })
  } catch (error) {
    console.error('[Database health check]', error)

    res.status(503).json({
      status: 'error',
      message: 'Không thể kết nối PostgreSQL',
    })
  }
})

app.get('/api/categories', (_req, res) => {
  res.json({ items: DANH_MUC_MAC_DINH })
})

app.use('/api/uploads', express.static(UPLOADS_DIR))
app.use('/api/uploads', uploadsRouter)
app.use('/api/auth', authRouter)
app.use('/api/listings', listingsRouter)
app.use('/api/admin', adminRouter)

app.use((_req, res) => {
  res.status(404).json({ message: 'Không tìm thấy đường dẫn.' })
})
