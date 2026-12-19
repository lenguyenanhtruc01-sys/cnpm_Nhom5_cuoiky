import { useEffect, useState } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { fetchApiHealth, type ApiHealth } from '../../services/api'
import { listingHref } from '../../services/listing-link'
import '../../components/shared.css'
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

const CATEGORIES = [
  { label: 'Tất cả', value: '', icon: '◈' },
  { label: 'Xe cộ', value: 'Xe cộ', icon: '🛵' },
  { label: 'Đồ điện tử', value: 'Đồ điện tử', icon: '💻' },
  { label: 'Đồ gia dụng', value: 'Đồ gia dụng', icon: '🏠' },
  { label: 'Thời trang', value: 'Thời trang', icon: '👕' },
  { label: 'Bất động sản', value: 'Bất động sản', icon: '🏢' },
  { label: 'Sách & Học tập', value: 'Sách & Học tập', icon: '📚' },
]

const DISTRICTS = [
  'Tất cả',
  'Hải Châu',
  'Thanh Khê',
  'Sơn Trà',
  'Ngũ Hành Sơn',
  'Liên Chiểu',
  'Cẩm Lệ',
  'Hòa Vang',
]

const money = (value: number) => `${value.toLocaleString('vi-VN')} đ`

function formatDateShort(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
}

export function HomePage() {
  const [health, setHealth] = useState<ApiHealth | 'checking'>('checking')
  const [items, setItems] = useState<ListingSummary[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('Tất cả')

  useEffect(() => {
    const controller = new AbortController()
    void fetchApiHealth(controller.signal)
      .then((result) => setHealth(result))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setHealth({
          status: 'unavailable',
          message:
            error instanceof Error ? error.message : 'Không thể kết nối API',
        })
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/listings', { signal: controller.signal })
      .then(async (res) => {
        const body = (await res.json()) as {
          items?: ListingSummary[]
          message?: string
        }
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

  const approvedItems = items.filter((item) => item.status === 'approved')

  const filteredItems = approvedItems.filter((item) => {
    const matchesCategory =
      selectedCategory === '' || item.category === selectedCategory
    const matchesDistrict =
      selectedDistrict === 'Tất cả' ||
      item.location.toLowerCase().includes(selectedDistrict.toLowerCase())
    return matchesCategory && matchesDistrict
  })

  return (
    <div className="ct-home-wrapper" id="home">
      <SiteHeader active="home" />

      <main className="ct-main">
        {/* BANNER GỌN KIỂU CHỢ TỐT */}
        <section className="ct-banner" aria-label="Giới thiệu DaNang Market">
          <div className="ct-banner-copy">
            <span className="ct-banner-tag">Chợ rao vặt Đà Nẵng</span>
            <h1>Mua bán nhanh, trao đổi tin cậy ngay gần bạn</h1>
            <p>
              Tìm kiếm đồ cũ, xe cộ, đồ điện tử, gia dụng tại Hải Châu, Thanh
              Khê, Sơn Trà và khắp các quận Đà Nẵng.
            </p>
            <div className="ct-banner-actions">
              <a className="ct-banner-primary" href="#post">
                ＋ Đăng tin miễn phí
              </a>
              <a className="ct-banner-secondary" href="#browse">
                Tìm kiếm nâng cao →
              </a>
            </div>
          </div>
          <div className="ct-banner-media">
            <img
              src="/danang-cau-rong.webp"
              alt="Cầu Rồng Đà Nẵng - DaNang Market"
            />
          </div>
        </section>

        {/* THANH DANH MỤC NGANG KIỂU CHỢ TỐT */}
        <section className="ct-section" aria-labelledby="categories-title">
          <div className="ct-section-head">
            <h2 id="categories-title">Khám phá danh mục</h2>
            <a className="ct-see-all" href="#browse">
              Xem tất cả →
            </a>
          </div>
          <div className="ct-categories-grid">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.value
              return (
                <button
                  key={cat.label}
                  type="button"
                  className={`ct-cat-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.value)}
                >
                  <span className="ct-cat-icon" aria-hidden="true">
                    {cat.icon}
                  </span>
                  <span className="ct-cat-label">{cat.label}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* TIN ĐĂNG MỚI + LỌC NHANH QUẬN/HUYỆN */}
        <section className="ct-section" aria-labelledby="listings-title">
          <div className="ct-section-head">
            <div>
              <h2 id="listings-title">
                Tin đăng mới tại Đà Nẵng ({filteredItems.length})
              </h2>
            </div>
            <span className="ct-api-pill">
              {health === 'checking'
                ? 'Đang kết nối...'
                : health.status === 'ok'
                  ? '● Hệ thống sẵn sàng'
                  : '○ Ngoại tuyến'}
            </span>
          </div>

          <div className="ct-district-bar" role="group" aria-label="Lọc theo quận Đà Nẵng">
            {DISTRICTS.map((district) => (
              <button
                key={district}
                type="button"
                className={`ct-district-pill ${selectedDistrict === district ? 'active' : ''}`}
                onClick={() => setSelectedDistrict(district)}
              >
                {district}
              </button>
            ))}
          </div>

          {loadingList && (
            <p className="ct-state-text">Đang tải danh sách tin đăng…</p>
          )}
          {listError && (
            <p className="ct-state-error" role="alert">
              {listError}
            </p>
          )}

          {!loadingList && !listError && filteredItems.length === 0 ? (
            <div className="ct-empty-box">
              <p>Chưa có tin đăng nào phù hợp với bộ lọc hiện tại.</p>
              <button
                type="button"
                className="ct-banner-secondary"
                onClick={() => {
                  setSelectedCategory('')
                  setSelectedDistrict('Tất cả')
                }}
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="ct-listings-grid">
              {filteredItems.map((item) => (
                <a
                  key={item.id}
                  href={listingHref(item.id)}
                  className="ct-listing-card"
                >
                  <div className="ct-card-thumb">
                    {item.image ? (
                      <img src={item.image} alt={item.title} loading="lazy" />
                    ) : (
                      <div className="ct-card-placeholder">Chưa có ảnh</div>
                    )}
                    <span className="ct-card-cat">{item.category}</span>
                  </div>
                  <div className="ct-card-body">
                    <h3 className="ct-card-title">{item.title}</h3>
                    <div className="ct-card-price">{money(item.price)}</div>
                    <div className="ct-card-meta">
                      <span>{item.location}</span>
                      <span>{formatDateShort(item.createdAt)}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}

          <div className="ct-more-row">
            <a
              className="ct-more-btn"
              href={
                selectedCategory
                  ? `#browse?category=${encodeURIComponent(selectedCategory)}`
                  : '#browse'
              }
            >
              Xem thêm &amp; lọc nâng cao trên trang Danh sách →
            </a>
          </div>
        </section>
      </main>

      <div className="ct-footer-wrap">
        <SiteFooter />
      </div>
    </div>
  )
}
