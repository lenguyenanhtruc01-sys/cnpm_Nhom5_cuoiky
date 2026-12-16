import 'dotenv/config'
import express from 'express'

const app = express()
const port = Number(process.env.PORT ?? 3001)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535')
}

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.listen(port, () => {
  console.info(`DaNang Market API listening on http://localhost:${port}`)
})
