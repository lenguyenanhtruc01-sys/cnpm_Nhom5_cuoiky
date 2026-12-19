import { useEffect, useRef, useState, type FormEvent } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { getAuthToken } from '../../services/auth'
import { listingHref } from '../../services/listing-link'
import './listing.css'

interface Detail {
  id: string
  status: 'approved' | 'pending' | 'hidden' | 'deleted' | 'rejected' | string
  title: string
  price: number
  description: string
  category: string
  location: string
  createdAt: string
  images: string[]
  seller: { name: string; phone: string | null }
  isFavorite: boolean
  similar: {
    id: string
    title: string
    price: number
    location: string
    image?: string | null
  }[]
}

const authHeaders = (): Record<string, string> => {
  const token = getAuthToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const money = (value: number) => `${value.toLocaleString('vi-VN')} đ`

function extractErrorMessage(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const message = (body as { message: unknown }).message
    if (typeof message === 'string' && message.length > 0) return message
  }
  return null
}

function parseDescriptionAndSpecs(raw: string): {
  summary: string
  specs: { label: string; value: string }[]
} {
  const marker = '--- Thông tin chi tiết ---'
  const idx = raw.indexOf(marker)
  if (idx === -1) {
    return { summary: raw.trim(), specs: [] }
  }
  const summary = raw.slice(0, idx).trim()
  const specBlock = raw.slice(idx + marker.length).trim()
  const specs = specBlock
    .split(/\n|•/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const colonIdx = line.indexOf(':')
      if (colonIdx === -1) return null
      return {
        label: line.slice(0, colonIdx).trim(),
        value: line.slice(colonIdx + 1).trim(),
      }
    })
    .filter((item): item is { label: string; value: string } =>
      Boolean(item && item.label && item.value),
    )
  return { summary, specs }
}

function maskPhone(phone: string): string {
  if (phone.length <= 4) return phone
  return `${phone.slice(0, 6)}****`
}

type LoadState =
  | { kind: 'loading' }
  | { kind: 'ok'; listing: Detail }
  | { kind: 'not-found'; message: string }
  | { kind: 'gone'; message: string }
  | { kind: 'error'; message: string }

const STATUS_NOTICE: Record<string, string> = {
  pending: 'Tin đang chờ duyệt và chưa hiển thị công khai.',
  hidden: 'Tin đã bị ẩn và không hiển thị công khai.',
  rejected: 'Tin bị từ chối và chưa hiển thị công khai.',
  deleted: 'Tin đã bị xóa.',
}

const QUICK_MESSAGES = [
  'Sản phẩm này còn không bạn?',
  'Có kèm phụ kiện không bạn?',
  'Còn bảo hành không bạn?',
  'Có thể xem hàng trực tiếp ở Đà Nẵng không?',
]

interface ContactState {
  name: string
  phone: string
  message: string
}

const EMPTY_CONTACT: ContactState = { name: '', phone: '', message: '' }

export function ListingDetailPage({
  id,
  tab: _tab,
}: {
  id: string
  tab: string
}) {
  const [state, setState] = useState<LoadState>({ kind: 'loading' })
  const [notice, setNotice] = useState('')
  const [image, setImage] = useState(0)
  const [saving, setSaving] = useState(false)
  const [showPhone, setShowPhone] = useState(false)
  const [contact, setContact] = useState<ContactState>(EMPTY_CONTACT)
  const [contactStatus, setContactStatus] = useState<
    | { kind: 'idle' }
    | { kind: 'sending' }
    | { kind: 'ok'; message: string }
    | { kind: 'error'; message: string }
  >({ kind: 'idle' })
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    setState({ kind: 'loading' })
    setImage(0)
    setNotice('')
    setShowPhone(false)
    setContact(EMPTY_CONTACT)
    setContactStatus({ kind: 'idle' })
  }, [id])

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/listings/${id}`, {
      signal: controller.signal,
      headers: authHeaders(),
    })
      .then(async (response) => {
        let body: unknown = null
        try {
          body = await response.json()
        } catch {
          body = null
        }
        const message = extractErrorMessage(body)

        if (response.status === 404) {
          setState({
            kind: 'not-found',
            message: message ?? 'Tin đăng không tồn tại hoặc chưa được công khai.',
          })
          return
        }
        if (response.status === 410) {
          setState({ kind: 'gone', message: message ?? 'Tin đăng đã bị xóa.' })
          return
        }
        if (!response.ok) {
          setState({
            kind: 'error',
            message: message ?? `API trả về mã HTTP ${response.status}.`,
          })
          return
        }
        setState({ kind: 'ok', listing: body as Detail })
      })
      .catch((reason: Error) => {
        if (reason.name === 'AbortError') return
        setState({
          kind: 'error',
          message: reason.message || 'Không tải được tin đăng.',
        })
      })
    return () => controller.abort()
  }, [id])

  async function toggleFavorite(listing: Detail) {
    setSaving(true)
    setNotice('')
    try {
      const response = await fetch(`/api/listings/${id}/favorite`, {
        method: listing.isFavorite ? 'DELETE' : 'PUT',
        headers: authHeaders(),
      })
      let body: unknown = null
      try {
        body = await response.json()
      } catch {
        body = null
      }
      const message = extractErrorMessage(body)

      if (response.status === 401) {
        setNotice(message ?? 'Bạn cần đăng nhập để lưu tin.')
        return
      }
      if (!response.ok) {
        setNotice(
          message ?? `Không cập nhật được yêu thích (HTTP ${response.status}).`,
        )
        return
      }
      const nextFavorite =
        typeof body === 'object' && body !== null && 'isFavorite' in body
          ? Boolean((body as { isFavorite: unknown }).isFavorite)
          : !listing.isFavorite

      setState((current) =>
        current.kind === 'ok'
          ? {
              kind: 'ok',
              listing: { ...current.listing, isFavorite: nextFavorite },
            }
          : current,
      )
      setNotice(nextFavorite ? 'Đã lưu tin yêu thích.' : 'Đã bỏ lưu tin.')
    } catch (reason) {
      setNotice(
        reason instanceof Error ? reason.message : 'Không cập nhật được yêu thích.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setContactStatus({ kind: 'sending' })
    try {
      const response = await fetch(`/api/listings/${id}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(contact),
      })
      let body: unknown = null
      try {
        body = await response.json()
      } catch {
        body = null
      }
      const message = extractErrorMessage(body)
      if (!response.ok) {
        setContactStatus({
          kind: 'error',
          message: message ?? `Không gửi được liên hệ (HTTP ${response.status}).`,
        })
        return
      }
      setContact(EMPTY_CONTACT)
      setContactStatus({
        kind: 'ok',
        message: 'Đã gửi liên hệ cho người bán thành công.',
      })
    } catch (reason) {
      setContactStatus({
        kind: 'error',
        message:
          reason instanceof Error ? reason.message : 'Không gửi được liên hệ.',
      })
    }
  }

  return (
    <div className="ct-home-wrapper">
      <SiteHeader active="home" />

      <main className="ct-detail-shell">
        {state.kind === 'loading' && (
          <div className="ct-detail-card">
            <p className="ct-detail-muted">Đang tải thông tin sản phẩm…</p>
          </div>
        )}

        {(state.kind === 'not-found' ||
          state.kind === 'gone' ||
          state.kind === 'error') && (
          <div className="ct-detail-card ct-detail-empty">
            <h1>
              {state.kind === 'gone'
                ? 'Tin đăng đã bị xóa'
                : 'Không thể xem tin đăng'}
            </h1>
            <p>{state.message}</p>
            <a className="button button-primary" href="#home">
              Về trang chủ
            </a>
          </div>
        )}

        {state.kind === 'ok' && (() => {
          const listing = state.listing
          const images = listing.images
          const activeIndex = Math.min(image, Math.max(0, images.length - 1))
          const statusBanner = STATUS_NOTICE[listing.status]
          const { summary, specs } = parseDescriptionAndSpecs(
            listing.description,
          )
          const sellerInitial =
            listing.seller.name.trim().charAt(0).toUpperCase() || 'N'

          return (
            <>
              <nav className="ct-detail-breadcrumbs" aria-label="Đường dẫn">
                <a href="#home">DaNang Market</a>
                <span>/</span>
                <a
                  href={`#browse?category=${encodeURIComponent(listing.category)}`}
                >
                  {listing.category}
                </a>
                <span>/</span>
                <span>{listing.location}</span>
                <span>/</span>
                <strong className="ct-bc-current">{listing.title}</strong>
              </nav>

              {statusBanner && (
                <div className="ct-detail-status-banner" role="status">
                  {statusBanner}
                </div>
              )}

              {/* KHỐI 2 CỘT CHỦ ĐẠO KIỂU CHỢ TỐT */}
              <section className="ct-detail-card ct-detail-hero">
                {/* CỘT TRÁI: GALLERY ẢNH */}
                <div className="ct-gallery-col">
                  <div className="ct-gallery-stage">
                    {images.length > 0 ? (
                      <img src={images[activeIndex]} alt={listing.title} />
                    ) : (
                      <div className="ct-gallery-empty">
                        Người bán chưa đăng ảnh sản phẩm
                      </div>
                    )}

                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="ct-gallery-arrow left"
                          aria-label="Ảnh trước"
                          onClick={() =>
                            setImage((prev) =>
                              prev <= 0 ? images.length - 1 : prev - 1,
                            )
                          }
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          className="ct-gallery-arrow right"
                          aria-label="Ảnh tiếp"
                          onClick={() =>
                            setImage((prev) =>
                              prev >= images.length - 1 ? 0 : prev + 1,
                            )
                          }
                        >
                          ›
                        </button>
                        <span className="ct-gallery-counter">
                          {activeIndex + 1}/{images.length}
                        </span>
                      </>
                    )}
                  </div>

                  {images.length > 1 && (
                    <div className="ct-gallery-thumbs">
                      {images.map((src, index) => (
                        <button
                          key={src}
                          type="button"
                          className={`ct-thumb-btn ${index === activeIndex ? 'active' : ''}`}
                          onClick={() => setImage(index)}
                          aria-label={`Xem ảnh ${index + 1}`}
                        >
                          <img src={src} alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* CỘT PHẢI: GIÁ, HÀNH ĐỘNG & NGƯỜI BÁN */}
                <div className="ct-info-col">
                  <div className="ct-title-row">
                    <h1>{listing.title}</h1>
                    <button
                      type="button"
                      className={`ct-save-btn ${listing.isFavorite ? 'saved' : ''}`}
                      disabled={saving}
                      onClick={() => void toggleFavorite(listing)}
                    >
                      {listing.isFavorite ? '♥ Đã lưu' : '♡ Lưu tin'}
                    </button>
                  </div>

                  <div className="ct-detail-price">{money(listing.price)}</div>

                  {notice && (
                    <p className="ct-inline-notice" role="alert">
                      {notice}
                    </p>
                  )}

                  <ul className="ct-meta-list">
                    <li>
                      <span aria-hidden="true">📍</span>
                      <span>{listing.location}</span>
                    </li>
                    <li>
                      <span aria-hidden="true">🕒</span>
                      <span>
                        Đăng ngày{' '}
                        {new Date(listing.createdAt).toLocaleDateString(
                          'vi-VN',
                        )}
                      </span>
                    </li>
                    <li>
                      <span aria-hidden="true">🏷️</span>
                      <span>{listing.category}</span>
                    </li>
                  </ul>

                  <div className="ct-primary-actions">
                    {listing.seller.phone ? (
                      showPhone ? (
                        <a
                          className="ct-btn-outline"
                          href={`tel:${listing.seller.phone}`}
                        >
                          📞 Gọi {listing.seller.phone}
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="ct-btn-outline"
                          onClick={() => setShowPhone(true)}
                        >
                          📞 Hiện số {maskPhone(listing.seller.phone)}
                        </button>
                      )
                    ) : (
                      <span className="ct-btn-disabled">
                        Không công khai SĐT
                      </span>
                    )}

                    <button
                      type="button"
                      className="ct-btn-solid"
                      onClick={() => messageInputRef.current?.focus()}
                    >
                      💬 Nhắn người bán
                    </button>
                  </div>

                  {/* CARD NGƯỜI BÁN + FORM NHẮN NHANH */}
                  <div className="ct-seller-box">
                    <div className="ct-seller-row">
                      <span className="ct-seller-avatar" aria-hidden="true">
                        {sellerInitial}
                      </span>
                      <div>
                        <strong>{listing.seller.name}</strong>
                        <p className="ct-seller-sub">
                          ● Đang hoạt động tại Đà Nẵng
                        </p>
                      </div>
                    </div>

                    <div className="ct-quick-chips">
                      {QUICK_MESSAGES.map((text) => (
                        <button
                          key={text}
                          type="button"
                          className="ct-quick-chip"
                          onClick={() => {
                            setContact((prev) => ({ ...prev, message: text }))
                            messageInputRef.current?.focus()
                          }}
                        >
                          {text}
                        </button>
                      ))}
                    </div>

                    <form className="ct-contact-form" onSubmit={submitContact}>
                      <div className="ct-contact-row">
                        <input
                          value={contact.name}
                          onChange={(e) =>
                            setContact({ ...contact, name: e.target.value })
                          }
                          required
                          minLength={2}
                          placeholder="Tên của bạn *"
                        />
                        <input
                          value={contact.phone}
                          onChange={(e) =>
                            setContact({ ...contact, phone: e.target.value })
                          }
                          required
                          inputMode="tel"
                          placeholder="Số điện thoại *"
                        />
                      </div>
                      <div className="ct-contact-send-row">
                        <textarea
                          ref={messageInputRef}
                          rows={2}
                          value={contact.message}
                          onChange={(e) =>
                            setContact({ ...contact, message: e.target.value })
                          }
                          required
                          minLength={10}
                          placeholder="Nhắn hỏi mua hàng (tối thiểu 10 ký tự)..."
                        />
                        <button
                          type="submit"
                          className="ct-btn-solid"
                          disabled={contactStatus.kind === 'sending'}
                        >
                          {contactStatus.kind === 'sending' ? 'Đang gửi' : 'Gửi'}
                        </button>
                      </div>
                      {contactStatus.kind === 'ok' && (
                        <p className="ct-form-ok" role="status">
                          {contactStatus.message}
                        </p>
                      )}
                      {contactStatus.kind === 'error' && (
                        <p className="ct-form-err" role="alert">
                          {contactStatus.message}
                        </p>
                      )}
                    </form>
                  </div>
                </div>
              </section>

              {/* MÔ TẢ CHI TIẾT */}
              <section className="ct-detail-card">
                <h2 className="ct-section-title">Mô tả chi tiết</h2>
                <p className="ct-description-body">
                  {summary || 'Người bán chưa thêm mô tả chi tiết.'}
                </p>
              </section>

              {/* BẢNG THÔNG TIN CHI TIẾT (2 CỘT KIỂU CHỢ TỐT) */}
              {specs.length > 0 && (
                <section className="ct-detail-card">
                  <h2 className="ct-section-title">Thông tin chi tiết</h2>
                  <div className="ct-specs-table">
                    {specs.map((spec) => (
                      <div className="ct-spec-row" key={spec.label}>
                        <span className="ct-spec-label">{spec.label}:</span>
                        <strong className="ct-spec-value">{spec.value}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="ct-sell-similar-bar">
                    <span>Bạn có sản phẩm tương tự?</span>
                    <a href="#post" className="ct-sell-similar-btn">
                      Đăng bán
                    </a>
                  </div>
                </section>
              )}

              {/* TIN ĐĂNG TƯƠNG TỰ */}
              <section className="ct-detail-card">
                <div className="ct-similar-head">
                  <h2 className="ct-section-title">Tin đăng tương tự</h2>
                  <a
                    href={`#browse?category=${encodeURIComponent(listing.category)}`}
                  >
                    Xem tất cả →
                  </a>
                </div>
                {listing.similar.length > 0 ? (
                  <div className="ct-similar-grid">
                    {listing.similar.map((item) => (
                      <a
                        key={item.id}
                        href={listingHref(item.id)}
                        className="ct-similar-card"
                      >
                        <div className="ct-similar-thumb">
                          {item.image ? (
                            <img src={item.image} alt={item.title} loading="lazy" />
                          ) : (
                            <span>Chưa có ảnh</span>
                          )}
                        </div>
                        <div className="ct-similar-body">
                          <strong className="ct-similar-title">{item.title}</strong>
                          <span className="ct-similar-price">
                            {money(item.price)}
                          </span>
                          <span className="ct-similar-loc">
                            📍 {item.location}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="ct-detail-muted">
                    Chưa có tin tương tự trong danh mục này.
                  </p>
                )}
              </section>
            </>
          )
        })()}
      </main>

      <div className="ct-footer-wrap">
        <SiteFooter />
      </div>
    </div>
  )
}
