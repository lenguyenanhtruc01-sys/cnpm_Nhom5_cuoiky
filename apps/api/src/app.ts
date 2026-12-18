import express from 'express'
import { listingsRouter } from './listings/router.ts'

export const app = express()

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/listings', listingsRouter)

app.use((_req, res) => {
  res.status(404).json({ message: 'Không tìm thấy đường dẫn.' })
})