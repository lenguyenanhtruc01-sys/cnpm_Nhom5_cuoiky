import { useEffect, useState } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { AccountListingsPage } from '../account/AccountListingsPage'
import { SiteHeader } from '../../components/SiteHeader'
import { fetchApiHealth, type ApiHealth } from '../../services/api'
import './home.css'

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

  useEffect(() => {
    const controller = new AbortController()

    void fetchApiHealth(controller.signal).then((result) => {
      setHealth(result)
    }).catch((error: unknown) => {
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
              <a className="button button-primary" href="#categories">
                Khám phá danh mục <span aria-hidden="true">↗</span>
              </a>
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
            <span className="section-caption">Dữ liệu danh mục sẽ được kết nối qua API.</span>
          </div>
          <div className="empty-panel">
            <span className="empty-icon" aria-hidden="true">
              ◫
            </span>
            <p>Danh mục sẽ xuất hiện tại đây khi module danh mục sẵn sàng.</p>
          </div>
        </section>

        <section
          className="content-section listings-section"
          id="listings"
          aria-labelledby="listings-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-kicker">Từ cộng đồng Đà Nẵng</p>
              <h2 id="listings-title">Tin đăng mới nhất</h2>
            </div>
            <span className="section-caption">Chưa có tin đăng để hiển thị.</span>
          </div>
          <div className="empty-panel empty-panel-listings">
            <span className="empty-icon" aria-hidden="true">
              ◷
            </span>
            <p>Tin đăng sẽ được hiển thị sau khi API danh sách được tích hợp.</p>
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

      <AccountListingsPage />
      <SiteFooter />
    </div>
  )
}
