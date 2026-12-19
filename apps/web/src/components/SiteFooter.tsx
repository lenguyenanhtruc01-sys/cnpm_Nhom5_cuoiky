import { BrandLogo } from './BrandLogo'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <a className="brand brand-footer" href="#home">
            <BrandLogo />
            <span className="brand-name">
              DaNang<span> Market</span>
            </span>
          </a>
          <p>Nền tảng mua bán và trao đổi dành cho cộng đồng tại Đà Nẵng.</p>
        </div>

        <div className="footer-contact">
          <strong>Liên hệ</strong>
          <span>📍 Đà Nẵng, Việt Nam</span>
          <span>✉️ hotro@danangmarket.vn</span>
        </div>
      </div>
    </footer>
  )
}
