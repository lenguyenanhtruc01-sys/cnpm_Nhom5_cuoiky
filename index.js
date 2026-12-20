// Điểm khởi chạy một cổng cho hosting (Pterodactyl Node.js generic)
const { execSync } = require('node:child_process')
const { existsSync } = require('node:fs')
const path = require('node:path')

const rootDir = __dirname
const webIndex = path.join(rootDir, 'apps', 'web', 'dist', 'index.html')

if (!existsSync(path.join(rootDir, 'node_modules'))) {
  console.log('[DaNang Market] Đang cài đặt dependencies...')
  execSync('npm install', { cwd: rootDir, stdio: 'inherit' })
}

if (!existsSync(webIndex)) {
  console.log('[DaNang Market] Đang build giao diện web...')
  execSync('npm run build --workspace @danang-market/web', {
    cwd: rootDir,
    stdio: 'inherit',
  })
}

// Nếu hosting chưa cấu hình PostgreSQL (.env / PGHOST), tự động chạy chế độ bộ nhớ tạm
if (!process.env.NODE_ENV && !process.env.PGHOST && !existsSync(path.join(rootDir, '.env'))) {
  process.env.NODE_ENV = 'test'
}

import('./apps/api/src/server.ts').catch((error) => {
  console.error('[DaNang Market] Lỗi khởi động server:', error)
  process.exit(1)
})
