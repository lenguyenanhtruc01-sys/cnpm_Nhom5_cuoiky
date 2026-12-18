
import dotenv from 'dotenv'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Pool } from 'pg'

// Xác định chính xác .env tại thư mục gốc dự án.
// db.ts nằm trong apps/api/src nên đi lên 3 cấp.
const currentDir = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(currentDir, '../../../.env')

const envResult = dotenv.config({ path: envPath })

if (envResult.error && process.env.NODE_ENV !== 'test') {
  console.warn(`[PostgreSQL] Không tìm thấy tệp .env tại ${envPath}, sử dụng biến môi trường mặc định.`)
}

const pool = new Pool({
  host: process.env.PGHOST ?? '127.0.0.1',
  port: Number(process.env.PGPORT ?? 5432),
  database: process.env.PGDATABASE ?? 'danang_market',
  user: process.env.PGUSER ?? 'postgres',
  password: process.env.PGPASSWORD,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
})

pool.on('error', (error) => {
  console.error('[PostgreSQL] Lỗi kết nối nhàn rỗi:', error)
})

export { pool }

export async function checkDatabaseConnection() {
  const result = await pool.query(
    'SELECT current_database() AS database, current_user AS username',
  )

  return result.rows[0]
}
