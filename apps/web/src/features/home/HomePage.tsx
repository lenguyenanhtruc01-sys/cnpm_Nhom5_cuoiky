import { useEffect, useState, type FormEvent } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { listingHref } from '../../services/listing-link'
import '../../components/shared.css'
import './home.css'

interface ListingSummary {
  id: string
  title: string
  price: number
  category: string
  location: string
  createdAt: string
  image: string | null
}

interface ListingsResponse {
  items: ListingSummary[]
  total: number
}

const categories = [
  { name: 'Bất động sản', icon: '⌂', tone: 'green' },
  { name: 'Xe cộ', icon: '◉', tone: 'blue' },
  { name: 'Đồ điện tử', icon: '▰', tone: 'purple' },
  { name: 'Đồ gia dụng', icon: '◆', tone: 'teal' },
  { name: 'Thời trang', icon: '♙', tone: 'orange' },
  { name: 'Sách', icon: '▤', tone: 'yellow' },
]

const money = (value: number) => `${value.toLocaleString('vi-VN')} đ`

export function HomePage() {
  const [keyword, setKeyword] = useState('')
  const [listings, setListings] = useState<ListingSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    fetch('/api/listings?page=1&pageSize=6&sort=newest', { signal: controller.signal })
      .then(async (response) => {
        const body = (await response.json()) as ListingsResponse & { message?: string }
        if (!response.ok) throw new Error(body.message || 'Không thể tải tin đăng.')
        setListings(body.items ?? [])
      })
      .catch((caught: unknown) => {
        if (caught instanceof DOMException && caught.name === 'AbortError') return
        setError(caught instanceof Error ? caught.message : 'Không thể tải tin đăng.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (keyword.trim()) params.set('keyword', keyword.trim())
    window.location.hash = `browse?${params.toString()}`
  }

  return (
    <div className="page-shell" id="home">
      <SiteHeader active="home" />
      <main>
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-content">
            <p className="hero-kicker">Marketplace địa phương • Đà Nẵng</p>
            <h1 id="hero-title">Mua sắm gần bạn.<br /><span>Kết nối dễ dàng.</span></h1>
            <p className="hero-description">Tìm nhanh những món đồ phù hợp hoặc đăng tin bán của bạn đến cộng đồng Đà Nẵng.</p>
            <form className="hero-search" onSubmit={submitSearch}>
              <span aria-hidden="true">⌕</span>
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Tìm sản phẩm, thương hiệu..."
                aria-label="Tìm kiếm sản phẩm"
              />
              <button type="submit">Tìm kiếm</button>
            </form>
            <div className="hero-actions">
              <a className="button button-primary" href="#browse?section=listings">Khám phá ngay <span aria-hidden="true">→</span></a>
              <a className="button button-orange" href="#account?tab=post">Đăng tin ngay <span aria-hidden="true">＋</span></a>
            </div>
          </div>
          <div className="hero-visual" aria-label="DaNang Market tại Đà Nẵng">
            <img src="/danang-cau-rong.webp" alt="Cầu Rồng tại Đà Nẵng" />
            <div className="hero-badge">
              <strong>Kết nối địa phương</strong>
              <span>Mua bán quanh Đà Nẵng</span>
            </div>
          </div>
        </section>

        <section className="home-section category-section" aria-labelledby="category-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Khám phá theo nhu cầu</p>
              <h2 id="category-title">Danh mục nổi bật</h2>
            </div>
            <a className="section-link" href="#browse?section=categories">Xem tất cả <span aria-hidden="true">→</span></a>
          </div>
          <div className="home-category-grid">
            {categories.map((item) => (
              <a
                key={item.name}
                className={`home-category-card tone-${item.tone}`}
                href={`#browse?section=listings&category=${encodeURIComponent(item.name)}`}
              >
                <span className="home-category-icon" aria-hidden="true">{item.icon}</span>
                <strong>{item.name}</strong>
                <span className="home-category-arrow" aria-hidden="true">→</span>
              </a>
            ))}
          </div>
        </section>

        <section className="home-section" aria-labelledby="latest-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Cập nhật mới nhất</p>
              <h2 id="latest-title">Tin đăng gần đây</h2>
            </div>
            <a className="section-link" href="#browse?section=listings">Xem tin đăng <span aria-hidden="true">→</span></a>
          </div>

          {loading && <div className="home-state">Đang tải tin đăng...</div>}
          {error && <div className="home-state home-state-error" role="alert">{error}</div>}
          {!loading && !error && listings.length === 0 && (
            <div className="home-state">Chưa có tin đăng nào được công khai.</div>
          )}
          {!loading && !error && listings.length > 0 && (
            <div className="home-listing-grid">
              {listings.map((item) => (
                <a className="home-listing-card" key={item.id} href={listingHref(item.id)}>
                  <div className="home-listing-image">
                    {item.image
                      ? <img src={item.image} alt={item.title} loading="lazy" />
                      : <span>Chưa có hình ảnh</span>}
                  </div>
                  <div className="home-listing-content">
                    <span className="home-listing-category">{item.category}</span>
                    <h3>{item.title}</h3>
                    <strong>{money(item.price)}</strong>
                    <span className="home-listing-location">⌖ {item.location.replace(', Đà Nẵng', '')}</span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>

        <section className="home-benefits" aria-labelledby="benefit-title">
          <div className="benefit-heading">
            <p className="section-kicker">Vì sao chọn DaNang Market</p>
            <h2 id="benefit-title">Mua bán thuận tiện hơn, ngay trong thành phố</h2>
          </div>
          <div className="benefit-grid">
            <article><span>01</span><h3>Dễ tìm kiếm</h3><p>Bộ lọc danh mục, khu vực và mức giá giúp bạn tìm đúng thứ cần mua.</p></article>
            <article><span>02</span><h3>Kết nối địa phương</h3><p>Tiếp cận tin đăng tại các quận, huyện và khu vực lân cận Đà Nẵng.</p></article>
            <article><span>03</span><h3>Đăng tin nhanh</h3><p>Tạo và quản lý tin bán của bạn khi đã đăng nhập tài khoản.</p></article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
