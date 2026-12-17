import { useEffect, useState } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { fetchApiHealth, type ApiHealth } from '../../services/api'
import { listingHref } from '../../services/listing-link'
import './home.css'

interface ListingSummary {
  id: string
  status: string
  title: string
  price: number
  category: string
  location: string
  createdAt: string
  image: string | null
}

function ApiStatus({ health }: { health: ApiHealth | 'checking' }) {
  if (health === 'checking') {
    return (
      <span className="api-status api-status-checking">
        <span className="status-dot" aria-hidden="true" />
        Đang kiểm tra kết nối
      </span>
    )
  }
  if (health.status === 'ok') {
    return (
      <span className="api-status api-status-ready">
        <span className="status-dot" aria-hidden="true" />
        API đang hoạt động
      </span>
    )
  }
  return (
    <span className="api-status api-status-error" role="status">
      <span className="status-dot" aria-hidden="true" />
      API chưa kết nối: {health.message}
    </span>
  )
}

const money = (value: number) => `${value.toLocaleString('vi-VN')} đ`

export function HomePage() {
  const [health, setHealth] = useState<ApiHealth | 'checking'>('checking')
  const [items, setItems] = useState<ListingSummary[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    void fetchApiHealth(controller.signal).then(setHealth).catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoadingList(true)
    setListError('')
    fetch('/api/listings', { signal: controller.signal })
      .then(async (res) => {
        const body = (await res.json()) as { items?: ListingSummary[]; message?: string }
        if (!res.ok) throw new Error(body.message || `HTTP ${res.status}`)
        setItems(body.items ?? [])
      })
      .catch((err: Error) => {
        if (err.name !== 'AbortError') {
          setListError(err.message || 'Không tải được danh sách tin.')
        }
      })
      .finally(() => setLoadingList(false))
    return () => controller.abort()
  }, [])

  return (
    <div className="page-shell" id="home">
      <SiteHeader />
      <main>
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              Chợ địa phương của bạn
            </div>
            <h1 id="hero-title">
              Mua bán dễ dàng,
              <br />
              <span>ngay tại Đà Nẵng.</span>
            </h1>
            <p className="hero-description">
              Một nơi để cộng đồng Đà Nẵng kết nối, tìm kiếm và trao đổi những món đồ hữu ích.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#listings">
                Xem tin đăng <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="hero-note">
              <ApiStatus health={health} />
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-sun" />
            <div className="art-hill art-hill-back" />
            <div className="art-hill art-hill-front" />
            <div className="art-card">
              <span className="art-card-icon">DN</span>
              <span className="art-card-title">Kết nối địa phương</span>
              <span className="art-card-caption">Mua bán gần bạn</span>
            </div>
          </div>
        </section>

        <section className="content-section listings-section" id="listings">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Từ cộng đồng Đà Nẵng</p>
              <h2>Tin đăng mới nhất</h2>
            </div>
            <span className="section-caption">{items.length} tin</span>
          </div>

          {loadingList && <p>Đang tải tin đăng…</p>}
          {listError && <p role="alert">{listError}</p>}

          <div
            style={{
              display: 'grid',
              gap: 14,
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            }}
          >
            {items.map((item) => (
              <a
                key={item.id}
                href={listingHref(item.id)}
                style={{
                  display: 'block',
                  textDecoration: 'none',
                  color: 'inherit',
                  border: '1px solid var(--color-border)',
                  borderRadius: 12,
                  overflow: 'hidden',
                  background: '#fff',
                }}
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '4/3',
                      display: 'grid',
                      placeItems: 'center',
                      background: 'var(--color-surface)',
                      color: 'var(--color-muted)',
                      fontSize: 13,
                    }}
                  >
                    Chưa có ảnh
                  </div>
                )}
                <div style={{ padding: 12 }}>
                  <strong>{item.title}</strong>
                  <div style={{ color: 'var(--color-green)', fontWeight: 700, marginTop: 4 }}>
                    {money(item.price)}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 4 }}>
                    {item.category} · {item.location}
                  </div>
                  {item.status !== 'approved' && (
                    <div style={{ fontSize: 11, color: '#9c3e30', marginTop: 4 }}>
                      {item.status}
                    </div>
                  )}
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}