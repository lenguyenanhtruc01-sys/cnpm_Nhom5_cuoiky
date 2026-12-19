import { useEffect, useState, type FormEvent } from 'react'
import { getAuthToken, getCurrentUser } from '../services/auth'
import { BrandLogo } from './BrandLogo'

type SiteHeaderProps = {
  active?: 'home' | 'browse' | 'categories' | 'account' | 'post' | 'mine' | 'admin'
  initialKeyword?: string
}

interface TokenSession {
  sub: string
  email: string
  vaiTro: string
}

const AVATAR_PALETTE = [
  '#176b4a',
  '#0f766e',
  '#1d4ed8',
  '#6d28d9',
  '#b45309',
  '#be185d',
]

function parseSessionFromToken(): TokenSession | null {
  const token = getAuthToken()
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3 || !parts[1]) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64)) as {
      sub?: string
      email?: string
      vaiTro?: string
      exp?: number
    }
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    if (!payload.sub || !payload.email) return null
    return {
      sub: payload.sub,
      email: payload.email,
      vaiTro: payload.vaiTro ?? 'nguoi_dung',
    }
  } catch {
    return null
  }
}

function getAvatarColor(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length] ?? '#176b4a'
}

export function SiteHeader({
  active = 'home',
  initialKeyword = '',
}: SiteHeaderProps) {
  const [searchTerm, setSearchTerm] = useState(initialKeyword)
  const [session, setSession] = useState<TokenSession | null>(() =>
    parseSessionFromToken(),
  )
  const [displayName, setDisplayName] = useState('')
  const showSearch = active !== 'browse'
  const isAdmin = session?.vaiTro === 'quan_tri_vien'

  useEffect(() => {
    const syncSession = () => {
      const next = parseSessionFromToken()
      setSession(next)
      if (!next) {
        setDisplayName('')
      } else {
        void getCurrentUser()
          .then((user) => setDisplayName(user.hoTen))
          .catch(() => setDisplayName(next.email.split('@')[0] ?? 'Tài khoản'))
      }
    }

    syncSession()
    window.addEventListener('hashchange', syncSession)
    window.addEventListener('storage', syncSession)
    window.addEventListener('focus', syncSession)
    return () => {
      window.removeEventListener('hashchange', syncSession)
      window.removeEventListener('storage', syncSession)
      window.removeEventListener('focus', syncSession)
    }
  }, [])

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const q = searchTerm.trim()
    window.location.hash = q
      ? `browse?keyword=${encodeURIComponent(q)}`
      : 'browse'
  }

  const label = displayName || session?.email.split('@')[0] || 'Tài khoản'
  const initial = label.trim().charAt(0).toUpperCase() || 'U'

  return (
    <header className="ct-header">
      <div className="ct-header-inner">
        <a className="ct-brand" href="#home" aria-label="DaNang Market - Trang chủ">
          <BrandLogo />
          <span className="ct-brand-name">
            DaNang<span> Market</span>
          </span>
        </a>

        {showSearch && (
          <form className="ct-search-form" onSubmit={handleSearchSubmit} role="search">
            <input
              type="search"
              className="ct-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm kiếm xe cộ, điện thoại, đồ gia dụng tại Đà Nẵng..."
              aria-label="Tìm kiếm tin đăng"
            />
            <button type="submit" className="ct-search-btn" aria-label="Tìm kiếm">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </form>
        )}

        <nav className="ct-nav" aria-label="Điều hướng chính">
          <a
            className={`ct-nav-link ${active === 'browse' || active === 'categories' ? 'active' : ''}`}
            href="#browse"
          >
            Danh mục
          </a>
          <a
            className={`ct-nav-link ${active === 'mine' ? 'active' : ''}`}
            href="#my-listings"
          >
            Quản lý tin
          </a>
          {isAdmin && (
            <a
              className={`ct-nav-link ${active === 'admin' ? 'active' : ''}`}
              href="#admin"
            >
              Quản trị
            </a>
          )}
        </nav>

        <div className="ct-header-actions">
          <a
            className={`ct-login-btn ${active === 'account' ? 'active' : ''}`}
            href="#account"
            title={session ? `Đã đăng nhập: ${label}` : 'Đăng nhập / Đăng ký'}
          >
            {session ? (
              <>
                <span
                  className="ct-avatar"
                  style={{ background: getAvatarColor(session.sub || session.email) }}
                  aria-hidden="true"
                >
                  {initial}
                  <span className="ct-avatar-dot" />
                </span>
                <span className="ct-user-label">{label}</span>
              </>
            ) : (
              'Tài khoản'
            )}
          </a>
          <a className="ct-post-btn" href="#post">
            ＋ ĐĂNG TIN
          </a>
        </div>
      </div>
    </header>
  )
}
