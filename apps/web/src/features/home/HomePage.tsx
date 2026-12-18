
import { useEffect, useState } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { ListingCard } from '../../components/ListingCard'
import { FilterBar } from '../../components/FilterBar'
import { Notification } from '../../components/Notification'
import { fetchApiHealth, type ApiHealth } from '../../services/api'
import '../../components/shared.css'
import './home.css'

const categories = [
  'Đồ điện tử',
  'Thời trang',
  'Gia dụng',
  'Sách và học tập',
]

const sampleListings = [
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
    category: 'Gia dụng',
    description: 'Bàn học phù hợp phòng trọ sinh viên.',
    image: '',
  },
  {
    title: 'Sách lập trình Python',
    price: '80.000đ',
    location: 'Liên Chiểu, Đà Nẵng',
    category: 'Sách và học tập',
    description: 'Sách còn tốt, phù hợp người mới học.',
    image: '',
  },
]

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

export function HomePage() {
  const [health, setHealth] = useState<ApiHealth | 'checking'>('checking')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [keyword, setKeyword] = useState('')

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

  const filteredListings = sampleListings.filter((listing) => {
    const matchesCategory =
      selectedCategory === '' || listing.category === selectedCategory

    const matchesKeyword = `${listing.title} ${listing.location}`
      .toLowerCase()
      .includes(keyword.toLowerCase())

    return matchesCategory && matchesKeyword
  })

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
              Một nơi để cộng đồng Đà Nẵng kết nối, tìm kiếm và trao đổi những
              món đồ hữu ích.
            </p>

            <div className="hero-actions">
              <Button
                variant="primary"
                onClick={() => {
                  document.getElementById('categories')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }}
              >
                Khám phá danh mục ↗
              </Button>

              <button
                className="button button-outline"
                type="button"
                disabled
                title="Chức năng đăng tin sẽ được tích hợp sau"
              >
                Đăng tin sắp mở
              </button>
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

          <FilterBar
            categories={categories}
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
        </section>

        <section
          className="content-section listings-section"
          id="listings"
          aria-labelledby="listings-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-kicker">Từ cộng đồng Đà Nẵng</p>
              <h2 id="listings-title">Tin đăng minh họa</h2>
            </div>
            <span className="section-caption">
              {filteredListings.length} tin đăng
            </span>
          </div>

          <div className="listing-search">
            <Input
              label="Tìm kiếm tin đăng"
              placeholder="Nhập tên sản phẩm hoặc địa điểm..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </div>

          <div className="sample-listings-grid">
            {filteredListings.length > 0 ? (
              filteredListings.map((listing) => (
                <ListingCard key={listing.title} {...listing} />
              ))
            ) : (
              <Notification
                type="info"
                message="Không tìm thấy tin đăng phù hợp."
              />
            )}
          </div>
        </section>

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

      <SiteFooter />
    </div>
  )
}


