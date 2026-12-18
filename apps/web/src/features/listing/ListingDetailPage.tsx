import { useEffect, useState, type FormEvent } from 'react'
import { listingHref, type ListingTab } from '../../services/listing-link'
import './listing.css'

interface Detail {
  id: string
  status: 'approved' | 'pending' | 'hidden' | 'deleted' | string
  title: string
  price: number
  description: string
  category: string
  location: string
  createdAt: string
  images: string[]
  seller: { name: string; phone: string | null }
  isFavorite: boolean
  similar: { id: string; title: string; price: number; location: string }[]
}

// TẠM THỜI, chỉ khi chạy dev: giả lập đăng nhập cho đến khi có module tài khoản.
const DEMO_KEY = 'demo-user'
const authHeaders = (): Record<string, string> =>
  import.meta.env.DEV && sessionStorage.getItem(DEMO_KEY)
    ? { 'x-demo-user': 'u2' }
    : {}

const money = (value: number) => `${value.toLocaleString('vi-VN')} đ`

function extractErrorMessage(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const message = (body as { message: unknown }).message
    if (typeof message === 'string' && message.length > 0) return message
  }
  return null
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
  deleted: 'Tin đã bị xóa.',
}

interface ContactState {
  name: string
  phone: string
  message: string
}

const EMPTY_CONTACT: ContactState = { name: '', phone: '', message: '' }

export function ListingDetailPage({ id, tab }: { id: string; tab: string }) {
  const [state, setState] = useState<LoadState>({ kind: 'loading' })
  const [notice, setNotice] = useState('')
  const [image, setImage] = useState(0)
  const [saving, setSaving] = useState(false)
  const [demo, setDemo] = useState(() => Boolean(sessionStorage.getItem(DEMO_KEY)))
  const [contact, setContact] = useState<ContactState>(EMPTY_CONTACT)
  const [contactStatus, setContactStatus] = useState<
    | { kind: 'idle' }
    | { kind: 'sending' }
    | { kind: 'ok'; message: string }
    | { kind: 'error'; message: string }
  >({ kind: 'idle' })

  const currentTab: ListingTab =
    tab === 'lien-he' || tab === 'tuong-tu' ? tab : ''

  // Reset khi đổi tin
  useEffect(() => {
    window.scrollTo(0, 0)
    setState({ kind: 'loading' })
    setImage(0)
    setNotice('')
    setContact(EMPTY_CONTACT)
    setContactStatus({ kind: 'idle' })
  }, [id])

  // Fetch lại khi đổi tin hoặc đổi trạng thái giả lập đăng nhập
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
  }, [id, demo])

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
      setState({
        kind: 'ok',
        listing: { ...listing, isFavorite: nextFavorite },
      })
    } catch {
      setNotice('Không kết nối được máy chủ.')
    } finally {
      setSaving(false)
    }
  }

  async function sendContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setContactStatus({ kind: 'sending' })
    try {
      const response = await fetch(`/api/listings/${id}/contact`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...authHeaders() },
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
      setContactStatus({
        kind: 'ok',
        message: 'Đã gửi liên hệ. Người bán sẽ sớm phản hồi.',
      })
      setContact(EMPTY_CONTACT)
    } catch {
      setContactStatus({ kind: 'error', message: 'Không kết nối được máy chủ.' })
    }
  }

  if (state.kind === 'loading') {
    return (
      <main className="detail">
        <a className="detail-back" href="#home">← Trang chủ</a>
        <p role="status">Đang tải tin đăng…</p>
      </main>
    )
  }

  if (state.kind !== 'ok') {
    const prefix =
      state.kind === 'not-found'
        ? 'Không tìm thấy tin đăng. '
        : state.kind === 'gone'
          ? 'Tin đăng đã bị xóa. '
          : 'Không tải được tin đăng. '
    return (
      <main className="detail">
        <a className="detail-back" href="#home">← Trang chủ</a>
        <p role="alert">
          {prefix}
          {state.message}
        </p>
      </main>
    )
  }

  const listing = state.listing
  const seller = listing.seller ?? { name: 'Người bán', phone: null }
  const images = Array.isArray(listing.images) ? listing.images : []
  const similar = Array.isArray(listing.similar) ? listing.similar : []
  const visibilityNotice =
    listing.status !== 'approved'
      ? (STATUS_NOTICE[listing.status] ?? 'Tin này chưa hiển thị công khai.')
      : null

  return (
    <main className="detail">
      <a className="detail-back" href="#home">← Trang chủ</a>
      <nav className="detail-tabs" aria-label="Các phần của tin">
        {(
          [
            ['', 'Thông tin'],
            ['lien-he', 'Liên hệ'],
            ['tuong-tu', 'Tin tương tự'],
          ] as [ListingTab, string][]
        ).map(([key, label]) => (
          <a
            key={key}
            href={listingHref(id, key)}
            aria-current={currentTab === key ? 'page' : undefined}
          >
            {label}
          </a>
        ))}
      </nav>

      {visibilityNotice && <p role="status">{visibilityNotice}</p>}

      {currentTab === '' && (
        <>
          {images.length > 0 ? (
            <>
              <img
                className="detail-image"
                src={images[image]}
                alt={listing.title}
              />
              {images.length > 1 && (
                <div className="detail-gallery">
                  {images.map((src, index) => (
                    <button
                      key={src}
                      type="button"
                      className="detail-thumb"
                      onClick={() => setImage(index)}
                      aria-pressed={index === image}
                      aria-label={`Xem ảnh ${index + 1}`}
                    >
                      <img src={src} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="detail-image">Chưa có ảnh</div>
          )}

          <h1>{listing.title}</h1>
          <p className="detail-price">{money(listing.price)}</p>
          <p>
            {listing.category} · {listing.location} ·{' '}
            {new Date(listing.createdAt).toLocaleDateString('vi-VN')}
          </p>
          <p className="detail-seller">Người bán: {seller.name}</p>
          <p className="detail-description">{listing.description}</p>

          <button
            className="button button-outline"
            type="button"
            disabled={saving}
            onClick={() => toggleFavorite(listing)}
          >
            {listing.isFavorite ? '♥ Bỏ lưu' : '♡ Lưu tin'}
          </button>
          {notice && (
            <p className="detail-notice" role="alert">
              {notice}
            </p>
          )}

          {import.meta.env.DEV && (
            <label>
              <input
                type="checkbox"
                checked={demo}
                onChange={(event) => {
                  if (event.target.checked)
                    sessionStorage.setItem(DEMO_KEY, '1')
                  else sessionStorage.removeItem(DEMO_KEY)
                  setNotice('')
                  setDemo(event.target.checked)
                }}
              />{' '}
              Giả lập đăng nhập (chỉ khi phát triển)
            </label>
          )}
        </>
      )}

      {currentTab === 'lien-he' && (
        <>
          <h2>Người bán: {seller.name}</h2>
          {seller.phone ? (
            <p>
              <a className="button button-primary" href={`tel:${seller.phone}`}>
                Gọi {seller.phone}
              </a>{' '}
              <a className="button button-outline" href={`sms:${seller.phone}`}>
                Nhắn tin
              </a>
            </p>
          ) : (
            <p>Người bán không công khai số điện thoại.</p>
          )}

          <form className="detail-form" onSubmit={sendContact}>
            <h3>Gửi liên hệ</h3>
            <label>
              Tên của bạn
              <input
                value={contact.name}
                onChange={(event) =>
                  setContact({ ...contact, name: event.target.value })
                }
                required
                minLength={2}
                autoComplete="name"
              />
            </label>
            <label>
              Số điện thoại
              <input
                value={contact.phone}
                onChange={(event) =>
                  setContact({ ...contact, phone: event.target.value })
                }
                required
                inputMode="tel"
                autoComplete="tel"
              />
            </label>
            <label>
              Nội dung
              <textarea
                value={contact.message}
                onChange={(event) =>
                  setContact({ ...contact, message: event.target.value })
                }
                rows={4}
                required
                minLength={10}
              />
            </label>
            <button
              className="button button-primary"
              type="submit"
              disabled={contactStatus.kind === 'sending'}
            >
              {contactStatus.kind === 'sending' ? 'Đang gửi…' : 'Gửi liên hệ'}
            </button>
            {contactStatus.kind === 'ok' && (
              <p role="status">{contactStatus.message}</p>
            )}
            {contactStatus.kind === 'error' && (
              <p className="detail-notice" role="alert">
                {contactStatus.message}
              </p>
            )}
          </form>
        </>
      )}

      {currentTab === 'tuong-tu' && (
        <>
          {similar.length > 0 ? (
            <>
              <h2>Tin tương tự</h2>
              <ul>
                {similar.map((item) => (
                  <li key={item.id}>
                    <a href={listingHref(item.id)}>{item.title}</a> ·{' '}
                    {money(item.price)} · {item.location}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>Chưa có tin tương tự.</p>
          )}
        </>
      )}
    </main>
  )
}