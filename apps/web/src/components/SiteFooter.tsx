import { BrandLogo } from './BrandLogo'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <a className="brand brand-footer" href="#home">
          <BrandLogo />
          <span className="brand-name">DaNang<span> Market</span></span>
        </a>
        <p>Nền tảng mua bán và trao đổi dành cho cộng đồng tại Đà Nẵng.</p>
      </div>
      <nav className="footer-links" aria-label="Liên kết chân trang">
        <a href="#home">Trang chủ</a>
        <a href="#browse?section=categories">Danh mục</a>
        <a href="#browse?section=listings">Tin đăng</a>
        <a href="#account">Tài khoản</a>
      </nav>
      <div className="footer-contact">
        <strong>Liên hệ</strong>
        <span>Đà Nẵng, Việt Nam</span>
      </div>
    </footer>
  )
}
