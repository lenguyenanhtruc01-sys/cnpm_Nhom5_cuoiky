import { useEffect, useState, type ChangeEvent } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { AccountListingsPage } from '../account/AccountListingsPage'
import { SiteHeader } from '../../components/SiteHeader'
import { fetchApiHealth, type ApiHealth } from '../../services/api'
import { listingHref } from '../../services/listing-link'
import '../../components/shared.css'
import './home.css'

// ============================================================
// Types
// ============================================================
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

interface SampleListing {
  title: string
  price: string
  location: string
  category: string
  description: string
  image: string
}

// ============================================================
// Data
// ============================================================
const categories = [
  'Đồ điện tử',
  'Thời trang',
  'Đồ gia dụng',
  'Sách',
]

const sampleListings: SampleListing[] = [
  {
    title: 'Tai nghe Bluetooth không dây',
    price: '350.000đ',
    location: 'Hải Châu, Đà Nẵng',
    category: 'Đồ điện tử',
    description: 'Tai nghe còn mới, sử dụng tốt.',
    image: '',
  },
  {
    title: 'Bàn học gỗ nhỏ gọn',
    price: '450.000đ',
    location: 'Thanh Khê, Đà Nẵng',
    category: 'Đồ gia dụng',
    description: 'Bàn học phù hợp phòng trọ sinh viên.',
    image: '',
  },
  {
    title: 'Sách lập trình Python',
    price: '80.000đ',
    location: 'Liên Chiểu, Đà Nẵng',
    category: 'Sách',
    description: 'Sách còn tốt, phù hợp người mới học.',
    image: '',
  },
]

// ============================================================
// Helpers
// ============================================================
const money = (value: number) => `${value.toLocaleString('vi-VN')} đ`

// ============================================================
// Inline Components (thay thế các component bị thiếu)
// ============================================================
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

function InlineButton({
  variant = 'primary',
  onClick,
  children,
  disabled,
  title,
}: {
  variant?: 'primary' | 'outline'
  onClick?: () => void
  children: React.ReactNode
  disabled?: boolean
  title?: string
}) {
  const className =
    variant === 'primary' ? 'button button-primary' : 'button button-outline'
  return (
    <button
      className={className}
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  )
}

function InlineInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
}) {
  return (
    <label className="input-field">
      <span className="input-label">{label}</span>
      <input
        className="input-control"
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </label>
  )
}

function InlineFilterBar({
  categories: cats,
  value,
  onChange,
}: {
  categories: string[]
  value: string
  onChange: (next: string) => void
}) {
  return (
    <div className="filter-bar" role="group" aria-label="Lọc theo danh mục">
      <button
        className={`filter-chip ${value === '' ? 'is-active' : ''}`}
        type="button"
        onClick={() => onChange('')}
      >
        Tất cả
      </button>
      {cats.map((cat) => (
        <button
          key={cat}
          className={`filter-chip ${value === cat ? 'is-active' : ''}`}
          type="button"
          onClick={() => onChange(cat)}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}

function InlineNotification({
  type = 'info',
  message,
}: {
  type?: 'info' | 'error' | 'success'
  message: string
}) {
  return (
    <div className={`notification notification-${type}`} role="status">
      {message}
    </div>
  )
}

function InlineListingCard({ listing }: { listing: SampleListing }) {
  return (
    <article className="listing-card">
      {listing.image ? (
        <img className="listing-card-image" src={listing.image} alt={listing.title} />
      ) : (
        <div className="listing-card-image listing-card-placeholder">
          Chưa có ảnh
        </div>
      )}
      <div className="listing-card-body">
        <h3 className="listing-card-title">{listing.title}</h3>
        <p className="listing-card-price">{listing.price}</p>
        <p className="listing-card-meta">
          {listing.category} · {listing.location}
        </p>
        <p className="listing-card-desc">{listing.description}</p>
      </div>
    </article>
  )
}

// ============================================================
// Main Page
// ============================================================
export function HomePage() {
  const [health, setHealth] = useState<ApiHealth | 'checking'>('checking')
  const [items, setItems] = useState<ListingSummary[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [keyword, setKeyword] = useState('')

  // Health check
  useEffect(() => {
    const controller = new AbortController()

    void fetchApiHealth(controller.signal)
      .then((result) => setHealth(result))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
        setHealth({
          status: 'unavailable',
          message:
            error instanceof Error ? error.message : 'Không thể kết nối API',
        })
      })

    return () => controller.abort()
  }, [])

  // Fetch listings thật
  useEffect(() => {
    const controller = new AbortController()
    setLoadingList(true)
    setListError('')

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

  // Xử lý onChange linh hoạt (event hoặc string)
  const handleKeywordChange = (
    eventOrValue: ChangeEvent<HTMLInputElement> | string,
  ) => {
    if (typeof eventOrValue === 'string') {
      setKeyword(eventOrValue)
    } else {
      setKeyword(eventOrValue.target.value)
    }
  }

  // Filter
  const matchKeyword = (text: string) =>
    text.toLowerCase().includes(keyword.toLowerCase())

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === '' || item.category === selectedCategory
    const matchesKeyword = matchKeyword(`${item.title} ${item.location}`)
    return matchesCategory && matchesKeyword
  })

  const filteredSamples = sampleListings.filter((listing) => {
    const matchesCategory =
      selectedCategory === '' || listing.category === selectedCategory
    const matchesKeyword = matchKeyword(
      `${listing.title} ${listing.location}`,
    )
    return matchesCategory && matchesKeyword
  })

  const hasRealListings = items.length > 0
  const displayedCount = hasRealListings
    ? filteredItems.length
    : filteredSamples.length

  return (
    <div className="page-shell" id="home">
      <SiteHeader />

      <main>
        {/* HERO */}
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
              Một nơi để cộng đồng Đà Nẵng kết nối, tìm kiếm và trao đổi những
              món đồ hữu ích.
            </p>

            <div className="hero-actions">
              <InlineButton
                variant="primary"
                onClick={() => {
                  document.getElementById('categories')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }}
              >
                Khám phá danh mục ↗
              </InlineButton>

              <a className="button button-outline" href="#browse">
                Xem tin đăng <span aria-hidden="true">↗</span>
              </a>

              <InlineButton
                variant="outline"
                disabled
                title="Chức năng đăng tin sẽ được tích hợp sau"
              >
                Đăng tin sắp mở
              </InlineButton>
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
            <span className="art-spark art-spark-one">✳</span>
            <span className="art-spark art-spark-two">✳</span>
          </div>
        </section>

        {/* CATEGORIES */}
        <section
          className="content-section"
          id="categories"
          aria-labelledby="categories-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-kicker">Khám phá</p>
              <h2 id="categories-title">Danh mục phổ biến</h2>
            </div>
            <span className="section-caption">Danh mục minh họa</span>
          </div>

          <InlineFilterBar
            categories={categories}
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
        </section>

        {/* LISTINGS */}
        <section
          className="content-section listings-section"
          id="listings"
          aria-labelledby="listings-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-kicker">Từ cộng đồng Đà Nẵng</p>
              <h2 id="listings-title">
                {hasRealListings
                  ? 'Tin đăng mới nhất'
                  : 'Tin đăng minh họa'}
              </h2>
            </div>
            <span className="section-caption">{displayedCount} tin</span>
          </div>

          <div className="listing-search">
            <InlineInput
              label="Tìm kiếm tin đăng"
              placeholder="Nhập tên sản phẩm hoặc địa điểm..."
              value={keyword}
              onChange={handleKeywordChange}
            />
            <InlineButton
              variant="outline"
              onClick={() => {
                const params = new URLSearchParams()
                if (keyword.trim()) params.set('keyword', keyword.trim())
                if (selectedCategory) params.set('category', selectedCategory)
                window.location.hash = `browse?${params.toString()}`
              }}
            >
              Tìm ở trang danh sách
            </InlineButton>
          </div>

          {loadingList && <p>Đang tải tin đăng…</p>}
          {listError && <p role="alert">{listError}</p>}

          {hasRealListings ? (
            filteredItems.length > 0 ? (
              <div
                style={{
                  display: 'grid',
                  gap: 14,
                  gridTemplateColumns:
                    'repeat(auto-fill, minmax(240px, 1fr))',
                }}
              >
                {filteredItems.map((item) => (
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
                        style={{
                          width: '100%',
                          aspectRatio: '4/3',
                          objectFit: 'cover',
                        }}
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
                      <div
                        style={{
                          color: 'var(--color-green)',
                          fontWeight: 700,
                          marginTop: 4,
                        }}
                      >
                        {money(item.price)}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--color-muted)',
                          marginTop: 4,
                        }}
                      >
                        {item.category} · {item.location}
                      </div>
                      {item.status !== 'approved' && (
                        <div
                          style={{
                            fontSize: 11,
                            color: '#9c3e30',
                            marginTop: 4,
                          }}
                        >
                          {item.status}
                        </div>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <InlineNotification
                type="info"
                message="Không tìm thấy tin đăng phù hợp."
              />
            )
          ) : (
            <div className="sample-listings-grid">
              {filteredSamples.length > 0 ? (
                filteredSamples.map((listing) => (
                  <InlineListingCard key={listing.title} listing={listing} />
                ))
              ) : (
                <InlineNotification
                  type="info"
                  message="Không tìm thấy tin đăng phù hợp."
                />
              )}
            </div>
          )}
        </section>

        {/* INTEGRATION NOTE */}
        <section className="integration-note" id="about">
          <div className="integration-mark" aria-hidden="true">
            +
          </div>
          <div>
            <p className="section-kicker">Đang khởi tạo</p>
            <h2>Nền tảng đang được xây dựng cùng cộng đồng.</h2>
          </div>
          <p>
            Các chức năng tài khoản, tìm kiếm và đăng tin sẽ được bổ sung theo
            từng module của nhóm.
          </p>
        </section>
      </main>

      <AccountListingsPage />
      <SiteFooter />
    </div>
  )
}