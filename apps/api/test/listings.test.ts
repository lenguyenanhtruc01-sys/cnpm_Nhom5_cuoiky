import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import express from 'express'
import type { Server } from 'node:http'
import { demoListings, memoryRepository } from '../src/listings/repository.ts'
import { listingRoutes } from '../src/listings/routes.ts'

let server: Server
let url = ''
before(() => {
  const data = [...demoListings, { ...demoListings[0]!, id: '9', status: 'deleted' as const }, { ...demoListings[0]!, id: '10', status: 'hidden' as const }, { ...demoListings[0]!, id: '11', status: 'rejected' as const }]
  const app = express()
  app.use(listingRoutes(memoryRepository(data), (r) => r.get('x-demo-user')))
  server = app.listen(0)
  url = `http://localhost:${(server.address() as { port: number }).port}`
})
after(() => server.close())

async function call(path: string, method = 'GET', user?: string) {
  const response = await fetch(url + path, { method, headers: user ? { 'x-demo-user': user } : {} })
  return { status: response.status, body: await response.json() }
}

test('TC01 xem tin đã duyệt, không lộ ownerId', async () => {
  const { status, body } = await call('/1')
  assert.equal(status, 200)
  assert.equal(body.ownerId, undefined)
  assert.deepEqual(body.similar.map((i: { id: string }) => i.id), ['2'])
})
test('TC02 tin không tồn tại', async () => assert.equal((await call('/x')).status, 404))
test('TC03 tin chờ duyệt: chỉ chủ tin xem được', async () => {
  assert.equal((await call('/3')).status, 404)
  assert.equal((await call('/3', 'GET', 'u2')).status, 404)
  assert.equal((await call('/3', 'GET', 'u1')).status, 200)
})
test('TC04 tin đã xóa', async () => assert.equal((await call('/9')).status, 410))
test('TC05 lưu tin khi chưa đăng nhập', async () => assert.equal((await call('/1/favorite', 'PUT')).status, 401))
test('TC06 lưu và bỏ lưu, riêng từng người', async () => {
  await call('/1/favorite', 'PUT', 'u2')
  assert.equal((await call('/1', 'GET', 'u2')).body.isFavorite, true)
  assert.equal((await call('/1', 'GET', 'u3')).body.isFavorite, false)
  await call('/1/favorite', 'DELETE', 'u2')
  assert.equal((await call('/1', 'GET', 'u2')).body.isFavorite, false)
})
test('TC07 không lưu được tin chưa duyệt của người khác', async () =>
  assert.equal((await call('/3/favorite', 'PUT', 'u2')).status, 404))
test('TC08 tin bị ẩn hoặc bị từ chối: chỉ chủ tin xem được', async () => {
  for (const id of ['10', '11']) {
    assert.equal((await call(`/${id}`, 'GET', 'u2')).status, 404)
    assert.equal((await call(`/${id}`, 'GET', 'u1')).status, 200)
  }
})
test('TC09 tin thiếu ảnh và tin nhiều ảnh', async () => {
  assert.equal((await call('/1')).body.images.length, 0)
  assert.equal((await call('/2')).body.images.length, 2)
})
