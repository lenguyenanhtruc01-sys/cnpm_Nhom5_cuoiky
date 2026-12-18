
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

async function api(path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init)
  const body = (await response.json()) as Record<string, unknown>
  return { status: response.status, body }
}

describe('Kiểm thử danh sách và chi tiết tin đăng', () => {
  it('TC01 - Tin đã duyệt có thể xem công khai', async () => {
    const result = await api('/api/listings/1')

    assert.equal(result.status, 200)
    assert.equal(result.body.id, '1')
    assert.equal(result.body.status, 'approved')
    assert.ok(Array.isArray(result.body.images))
  })

  it('TC02 - Tin không tồn tại trả về 404', async () => {
    const result = await api('/api/listings/999')

    assert.equal(result.status, 404)
  })

  it('TC03 - Tin đã xóa trả về 410', async () => {
    const result = await api('/api/listings/4')

    assert.equal(result.status, 410)
  })

  it('TC04 - Tin chờ duyệt không được công khai', async () => {
    const result = await api('/api/listings/3')

    assert.equal(result.status, 404)
  })

  it('TC05 - Tin mẫu số 1 không có ảnh, tin số 2 có ảnh', async () => {
    const first = await api('/api/listings/1')
    const second = await api('/api/listings/2')

    assert.equal((first.body.images as unknown[]).length, 0)
    assert.equal((second.body.images as unknown[]).length, 2)
  })

  it('TC06 - Tin đã duyệt có danh sách tin tương tự', async () => {
    const result = await api('/api/listings/1')

    assert.ok(Array.isArray(result.body.similar))
  })
})

describe('Tìm kiếm, lọc, sắp xếp và phân trang', () => {
  it('TC01-bổ sung - Tìm từ khóa không phân biệt hoa thường', async () => {
    const result = await api('/api/listings?keyword=laptop')
    assert.equal(result.status, 200)
    assert.ok((result.body.items as unknown[]).length > 0)
  })

  it('TC02-bổ sung - Lọc theo danh mục và khoảng giá', async () => {
    const result = await api(
      '/api/listings?category=%C4%90%E1%BB%93%20gia%20d%E1%BB%A5ng&minPrice=400000&maxPrice=5000000',
    )
    assert.equal(result.status, 200)
    const items = result.body.items as Array<Record<string, unknown>>
    assert.ok(items.every((item) => item.category === 'Đồ gia dụng'))
    assert.ok(items.every((item) => Number(item.price) >= 400000))
    assert.ok(items.every((item) => Number(item.price) <= 5000000))
  })

  it('TC02.1-bổ sung - Lọc danh mục con theo tiêu đề/mô tả', async () => {
    const result = await api('/api/listings?category=%C4%90%E1%BB%93%20%C4%91i%E1%BB%87n%20t%E1%BB%AD&subcategory=Laptop')
    assert.equal(result.status, 200)
    const items = result.body.items as Array<Record<string, unknown>>
    assert.ok(items.length > 0)
    assert.ok(items.every((item) => String(item.title).toLowerCase().includes('laptop')))
  })

  it('TC03-bổ sung - Sắp xếp giá tăng dần', async () => {
    const result = await api('/api/listings?sort=price_asc&pageSize=50')
    assert.equal(result.status, 200)
    const items = result.body.items as Array<Record<string, unknown>>
    const prices = items.map((item) => Number(item.price))
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b))
  })

  it('TC04-bổ sung - Từ khóa không có kết quả', async () => {
    const result = await api('/api/listings?keyword=khong-co-san-pham-nay')
    assert.equal(result.status, 200)
    assert.equal(result.body.total, 0)
  })

  it('TC05-bổ sung - Khoảng giá sai trả về 400', async () => {
    const result = await api('/api/listings?minPrice=5000000&maxPrice=100000')
    assert.equal(result.status, 400)
  })
})

describe('Kiểm thử chức năng lưu tin yêu thích', () => {
  it('TC07 - Chưa đăng nhập không được lưu tin', async () => {
    const result = await api('/api/listings/1/favorite', {
      method: 'PUT',
    })

    assert.equal(result.status, 401)
  })

  it('TC08 - Chưa đăng nhập không được bỏ lưu tin', async () => {
    const result = await api('/api/listings/1/favorite', {
      method: 'DELETE',
    })

    assert.equal(result.status, 401)
  })

  it('TC09 - Tin không tồn tại không thể lưu', async () => {
    const result = await api('/api/listings/999/favorite', {
      method: 'PUT',
      headers: { 'x-demo-user': 'u1' },
    })

    assert.equal(result.status, 404)
  })
})

describe('Kiểm thử chức năng liên hệ người bán', () => {
  it('TC10 - Thiếu thông tin liên hệ trả về 400', async () => {
    const result = await api('/api/listings/1/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Khách' }),
    })

    assert.equal(result.status, 400)
  })

  it('TC11 - Liên hệ tin chưa duyệt bị từ chối', async () => {
    const result = await api('/api/listings/3/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Khách hàng',
        phone: '0901234567',
        message: 'Tôi muốn hỏi thêm thông tin về sản phẩm này.',
      }),
    })

    assert.equal(result.status, 404)
  })
})
