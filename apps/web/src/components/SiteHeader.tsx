export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label="DaNang Market - Trang chủ">
        <span className="brand-mark" aria-hidden="true">
          D
        </span>
        <span className="brand-name">
          DaNang<span> Market</span>
        </span>
      </a>

      <nav className="main-nav" aria-label="Điều hướng chính">
        <a className="nav-link nav-link-active" href="#home">
          Trang chủ
        </a>
        <a className="nav-link" href="#categories">
          Danh mục
        </a>
        <a className="nav-link" href="#listings">
          Tin đăng
        </a>
      </nav>

      <div className="header-actions">
        <button className="button button-quiet" type="button" disabled>
          Đăng nhập
        </button>
        <button className="button button-primary button-small" type="button" disabled>
          Đăng tin
        </button>
      </div>
    </header>
  )
}
