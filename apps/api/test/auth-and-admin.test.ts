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
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })
  const body = (await res.json()) as Record<string, unknown>
  return { status: res.status, body }
}

describe('Tài khoản & Xác thực (Túc + Bảo Duy)', () => {
  let userToken = ''

  it('Đăng ký tài khoản mới thành công trả 201 và token', async () => {
    const res = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        hoTen: 'Nguyễn Văn Túc',
        email: 'tuc.test@danangmarket.local',
        soDienThoai: '0905999888',
        matKhau: 'MatKhau123!',
      }),
    })
    assert.equal(res.status, 201)
    assert.equal(typeof res.body.token, 'string')
    const user = res.body.user as Record<string, unknown>
    assert.equal(user.vaiTro, 'nguoi_dung')
    assert.equal(user.matKhauBam, undefined)
    userToken = res.body.token as string
  })

  it('Đăng ký trùng email trả 409', async () => {
    const res = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        hoTen: 'Trùng Email',
        email: 'tuc.test@danangmarket.local',
        matKhau: 'MatKhau123!',
      }),
    })
    assert.equal(res.status, 409)
  })

  it('Đăng nhập sai mật khẩu trả 401', async () => {
    const res = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'tuc.test@danangmarket.local',
        matKhau: 'SaiMatKhau',
      }),
    })
    assert.equal(res.status, 401)
  })

  it('Lấy và cập nhật thông tin cá nhân với Bearer token', async () => {
    const unauth = await api('/api/auth/me')
    assert.equal(unauth.status, 401)

    const me = await api('/api/auth/me', {
      headers: { authorization: `Bearer ${userToken}` },
    })
    assert.equal(me.status, 200)

    const updated = await api('/api/auth/me', {
      method: 'PATCH',
      headers: { authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ hoTen: 'Nguyễn Văn Túc (Đã sửa)' }),
    })
    assert.equal(updated.status, 200)
    assert.equal(
      (updated.body.user as Record<string, unknown>).hoTen,
      'Nguyễn Văn Túc (Đã sửa)',
    )
  })
})

describe('Đăng tin, Quyền sở hữu & Kiểm duyệt Admin', () => {
  let ownerToken = ''
  let otherToken = ''
  let adminToken = ''
  let createdListingId = ''

  before(async () => {
    const [ownerRes, otherRes, adminRes] = await Promise.all([
      api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'vana@danangmarket.local',
          matKhau: '12345678',
        }),
      }),
      api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'thib@danangmarket.local',
          matKhau: '12345678',
        }),
      }),
      api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'admin@danangmarket.local',
          matKhau: 'Admin123!',
        }),
      }),
    ])
    ownerToken = ownerRes.body.token as string
    otherToken = otherRes.body.token as string
    adminToken = adminRes.body.token as string
  })

  it('Đăng tin mới chưa đăng nhập trả 401', async () => {
    const res = await api('/api/listings', {
      method: 'POST',
      body: JSON.stringify({ title: 'Tin không hợp lệ' }),
    })
    assert.equal(res.status, 401)
  })

  it('Đăng tin mới hợp lệ mặc định trạng thái pending', async () => {
    const res = await api('/api/listings', {
      method: 'POST',
      headers: { authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        title: 'iPhone 13 128GB còn mới tại Đà Nẵng',
        price: 9500000,
        category: 'Đồ điện tử',
        location: 'Hải Châu, Đà Nẵng',
        description: 'Máy nguyên zin, pin 89%, giao dịch trực tiếp tại Hải Châu.',
        images: [],
      }),
    })
    assert.equal(res.status, 201)
    assert.equal(res.body.status, 'pending')
    createdListingId = res.body.id as string
  })

  it('Người khác không thể sửa hoặc xóa tin (trả 403)', async () => {
    const patchRes = await api(`/api/listings/${createdListingId}`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${otherToken}` },
      body: JSON.stringify({ title: 'Cố tình sửa tin người khác' }),
    })
    assert.equal(patchRes.status, 403)

    const delRes = await api(`/api/listings/${createdListingId}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${otherToken}` },
    })
    assert.equal(delRes.status, 403)
  })

  it('Người dùng thường gọi API quản trị bị chặn 403', async () => {
    const res = await api('/api/admin/listings', {
      headers: { authorization: `Bearer ${ownerToken}` },
    })
    assert.equal(res.status, 403)
  })

  it('Admin duyệt tin thành công và tin hiển thị công khai', async () => {
    const approveRes = await api(
      `/api/admin/listings/${createdListingId}/status`,
      {
        method: 'PATCH',
        headers: { authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status: 'da_duyet' }),
      },
    )
    assert.equal(approveRes.status, 200)
    assert.equal(approveRes.body.status, 'approved')

    const publicView = await api(`/api/listings/${createdListingId}`)
    assert.equal(publicView.status, 200)
  })

  it('Chủ tin tự sửa và tự xóa tin của mình thành công', async () => {
    const patchRes = await api(`/api/listings/${createdListingId}`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ price: 9000000 }),
    })
    assert.equal(patchRes.status, 200)
    assert.equal(patchRes.body.price, 9000000)
    assert.equal(patchRes.body.status, 'pending')

    const delRes = await api(`/api/listings/${createdListingId}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${ownerToken}` },
    })
    assert.equal(delRes.status, 200)

    const afterDelete = await api(`/api/listings/${createdListingId}`)
    assert.equal(afterDelete.status, 410)
  })

  it('Upload ảnh base64 thành công và truy cập được ảnh tĩnh', async () => {
    // 1x1 PNG pixel
    const pngBase64 =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    const uploadRes = await api('/api/uploads', {
      method: 'POST',
      headers: { authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ dataUrl: pngBase64 }),
    })
    assert.equal(uploadRes.status, 201)
    assert.match(uploadRes.body.url as string, /^\/api\/uploads\/.+\.png$/)

    const staticRes = await fetch(`${baseUrl}${uploadRes.body.url as string}`)
    assert.equal(staticRes.status, 200)
  })
})
