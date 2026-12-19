
import { useEffect, useState } from 'react'
import { BrandLogo } from './BrandLogo'

type SiteHeaderProps = {
  active?: 'home' | 'categories' | 'listings'
}

export function SiteHeader({ active }: SiteHeaderProps) {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash)

    window.addEventListener('hashchange', updateHash)

    return () => {
      window.removeEventListener('hashchange', updateHash)
    }
  }, [])

  const section = hash.split('?')[1]
  const params = new URLSearchParams(section || '')

  const currentPage =
    hash.startsWith('#browse')
      ? params.get('section') === 'categories'
        ? 'categories'
        : 'listings'
      : hash.startsWith('#listing')
        ? 'listings'
        : 'home'

  const selected = active ?? (currentPage || 'home')

  return (
    <header className="site-header">
      <a
        className="brand"
        href="#home"
        aria-label="DaNang Market - Trang chủ"
      >
        <BrandLogo />
        <span className="brand-name">
          DaNang<span> Market</span>
        </span>
      </a>

      <nav className="main-nav" aria-label="Điều hướng chính">
        <a
          className={`nav-link ${selected === 'home' ? 'nav-link-active' : ''}`}
          href="#home"
        >
          Trang chủ
        </a>

        <a
          className={`nav-link ${selected === 'categories' ? 'nav-link-active' : ''}`}
          href="#browse?section=categories"
        >
          Danh mục
        </a>

        <a
          className={`nav-link ${selected === 'listings' ? 'nav-link-active' : ''}`}
          href="#browse?section=listings"
        >
          Tin đăng
        </a>
      </nav>

      <div className="header-actions">
        <a className="button button-quiet" href="#account">
          Đăng nhập
        </a>

        <a
          className="button button-primary button-small"
          href="#account?tab=post"
        >
          ＋ Đăng tin
        </a>
      </div>
    </header>
  )
}
