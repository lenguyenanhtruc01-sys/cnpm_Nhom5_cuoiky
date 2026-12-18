import { after, before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import { app } from '../src/app.ts'

let server: Server
let baseUrl = ''

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const address = server.address()
      if (address && typeof address === 'object') {
        baseUrl = `http://127.0.0.1:${address.port}`
      }
      resolve()
    })
  })
})

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
})

const request = (path: string, init?: RequestInit) =>
  fetch(`${baseUrl}${path}`, init)

describe('GET /api/listings/:id', () => {
  it('TC01 — tin đã duyệt trả đủ trường', async () => {
    const res = await request('/api/listings/1')
    assert.equal(res.status, 200)
    const body = (await res.json()) as Record<string, unknown>
    assert.equal(body.id, '1')
    assert.equal(body.status, 'approved')
    assert.ok(Array.isArray(body.images))
    assert.equal((body.images as unknown[]).length, 0)
    assert.ok(Array.isArray(body.similar))
  })

  it('TC02 — tin không tồn tại trả 404', async () => {
    const res = await request('/api/listings/999')
    assert.equal(res.status, 404)
  })

  it('TC03 — tin đã xóa trả 410', async () => {
    const res = await request('/api/listings/4')
    assert.equal(res.status, 410)
  })

  it('TC04 — tin chờ duyệt, không phải chủ, trả 404', async () => {
    const res = await request('/api/listings/3')
    assert.equal(res.status, 404)
  })

  it('TC05 — tin chờ duyệt, là chủ, trả 200', async () => {
    const res = await request('/api/listings/3', {
      headers: { 'x-demo-user': 'u2' },
    })
    assert.equal(res.status, 200)
    const body = (await res.json()) as Record<string, unknown>
    assert.equal(body.status, 'pending')
  })

  it('TC09 — tin 1 không ảnh, tin 2 hai ảnh', async () => {
    const [first, second] = await Promise.all([
      request('/api/listings/1').then(
        (r) => r.json() as Promise<Record<string, unknown>>,
      ),
      request('/api/listings/2').then(
        (r) => r.json() as Promise<Record<string, unknown>>,
      ),
    ])
    assert.equal((first.images as unknown[]).length, 0)
    assert.equal((second.images as unknown[]).length, 2)
  })

  it('TC16 — tin 1 có tin tương tự cùng danh mục', async () => {
    const res = await request('/api/listings/1')
    const body = (await res.json()) as { similar: { id: string }[] }
    assert.ok(body.similar.some((item) => item.id === '5'))
  })
})

describe('Favorite', () => {
  it('TC06 — PUT khi đã đăng nhập trả 200', async () => {
    const res = await request('/api/listings/1/favorite', {
      method: 'PUT',
      headers: { 'x-demo-user': 'u1' },
    })
    assert.equal(res.status, 200)
    const body = (await res.json()) as { isFavorite: boolean }
    assert.equal(body.isFavorite, true)
  })

  it('TC07 — PUT khi chưa đăng nhập trả 401', async () => {
    const res = await request('/api/listings/1/favorite', { method: 'PUT' })
    assert.equal(res.status, 401)
  })

  it('TC08 — DELETE khi đã đăng nhập trả 200', async () => {
    const res = await request('/api/listings/1/favorite', {
      method: 'DELETE',
      headers: { 'x-demo-user': 'u1' },
    })
    assert.equal(res.status, 200)
    const body = (await res.json()) as { isFavorite: boolean }
    assert.equal(body.isFavorite, false)
  })

  it('TC11 — PUT tin không tồn tại trả 404', async () => {
    const res = await request('/api/listings/999/favorite', {
      method: 'PUT',
      headers: { 'x-demo-user': 'u1' },
    })
    assert.equal(res.status, 404)
  })

  it('TC12 — PUT tin đã xóa trả 410', async () => {
    const res = await request('/api/listings/4/favorite', {
      method: 'PUT',
      headers: { 'x-demo-user': 'u1' },
    })
    assert.equal(res.status, 410)
  })
})

describe('Contact', () => {
  it('TC13 — gửi liên hệ hợp lệ trả 201', async () => {
    const res = await request('/api/listings/1/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Khách',
        phone: '0901234567',
        message: 'Tôi muốn hỏi thêm về tin này.',
      }),
    })
    assert.equal(res.status, 201)
    const body = (await res.json()) as { id: string }
    assert.ok(body.id.length > 0)
  })

  it('TC14 — thiếu trường trả 400', async () => {
    const res = await request('/api/listings/1/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'A' }),
    })
    assert.equal(res.status, 400)
  })

  it('TC15 — liên hệ tin chưa duyệt trả 404', async () => {
    const res = await request('/api/listings/3/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Khách',
        phone: '0901234567',
        message: 'Nội dung đủ dài để hợp lệ.',
      }),
    })
    assert.equal(res.status, 404)
  })
})