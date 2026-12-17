import { useState, type FormEvent } from 'react'
import './account-listings.css'

type Tab = 'account' | 'post' | 'mine'
type AuthMode = 'login' | 'register'
type Listing = {
  id: number
  title: string
  price: number
  category: string
  location: string
  description: string
  status: 'Chờ duyệt'
  imageNames: string[]
}

const categories = ['Điện thoại', 'Máy tính', 'Đồ gia dụng', 'Xe cộ', 'Thời trang', 'Khác']

export function AccountListingsPage() {
  const [tab, setTab] = useState<Tab>('account')
  const [authMode, setAuthMode] = useState<AuthMode>('register')
  const [notice, setNotice] = useState('')
  const [listings, setListings] = useState<Listing[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [location, setLocation] = useState('')

  function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('Biểu mẫu hợp lệ. Chức năng xác thực sẽ hoạt động sau khi nhóm tích hợp API tài khoản.')
  }

  function resetListingForm() {
    setTitle('')
    setDescription('')
    setPrice('')
    setCategory(categories[0])
    setLocation('')
    setEditingId(null)
  }

  function handleListingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const imageNames = (data.getAll('images') as File[])
      .filter((file) => file.size > 0)
      .map((file) => file.name)

    const nextListing: Listing = {
      id: editingId ?? Date.now(),
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      location: location.trim(),
      status: 'Chờ duyệt',
      imageNames,
    }

    setListings((current) =>
      editingId === null
        ? [nextListing, ...current]
        : current.map((listing) => (listing.id === editingId ? nextListing : listing)),
    )
    setNotice(
      editingId === null
        ? 'Đã tạo bản xem thử tin đăng. Tin đang ở trạng thái Chờ duyệt (dữ liệu hiện chỉ lưu trong phiên trình duyệt).'
        : 'Đã cập nhật bản xem thử tin đăng.',
    )
    resetListingForm()
    form.reset()
    setTab('mine')
  }

  function startEditing(listing: Listing) {
    setTitle(listing.title)
    setDescription(listing.description)
    setPrice(String(listing.price))
    setCategory(listing.category)
    setLocation(listing.location)
    setEditingId(listing.id)
    setNotice('')
    setTab('post')
  }

  function deleteListing(id: number) {
    setListings((current) => current.filter((listing) => listing.id !== id))
    setNotice('Đã xóa tin khỏi danh sách xem thử.')
  }

  return (
    <section className="tuc-module" aria-labelledby="tuc-module-title">
      <div className="tuc-module-heading">
        <p className="tuc-kicker">KHU VỰC THÀNH VIÊN</p>
        <h2 id="tuc-module-title">Tài khoản & tin đăng</h2>
        <p>Quản lý tài khoản và các tin mua bán của bạn trên DaNang Market.</p>
      </div>

      <div className="tuc-tabs" role="tablist" aria-label="Chức năng thành viên">
        <button className={tab === 'account' ? 'tuc-tab active' : 'tuc-tab'} onClick={() => { setTab('account'); setNotice('') }} type="button">Tài khoản</button>
        <button className={tab === 'post' ? 'tuc-tab active' : 'tuc-tab'} onClick={() => { setTab('post'); setNotice('') }} type="button">Đăng tin</button>
        <button className={tab === 'mine' ? 'tuc-tab active' : 'tuc-tab'} onClick={() => { setTab('mine'); setNotice('') }} type="button">Tin của tôi <span>{listings.length}</span></button>
      </div>

      {notice && <p className="tuc-notice" role="status">{notice}</p>}

      {tab === 'account' && (
        <div className="tuc-panel tuc-auth-panel">
          <div>
            <p className="tuc-kicker">CHÀO MỪNG BẠN</p>
            <h3>{authMode === 'register' ? 'Tạo tài khoản mới' : 'Đăng nhập tài khoản'}</h3>
            <p className="tuc-muted">Tham gia cộng đồng mua bán tại Đà Nẵng.</p>
            <div className="tuc-mode-switch">
              <button type="button" className={authMode === 'register' ? 'selected' : ''} onClick={() => { setAuthMode('register'); setNotice('') }}>Đăng ký</button>
              <button type="button" className={authMode === 'login' ? 'selected' : ''} onClick={() => { setAuthMode('login'); setNotice('') }}>Đăng nhập</button>
            </div>
          </div>
          <form className="tuc-form" onSubmit={handleAuth}>
            {authMode === 'register' && <label>Họ và tên<input name="fullName" type="text" placeholder="Nguyễn Văn A" minLength={2} required /></label>}
            <label>Email<input name="email" type="email" placeholder="ban@example.com" autoComplete="email" required /></label>
            {authMode === 'register' && <label>Số điện thoại<input name="phone" type="tel" placeholder="09xxxxxxxx" pattern="[0-9+ .-]{9,15}" required /></label>}
            <label>Mật khẩu<input name="password" type="password" placeholder="Ít nhất 8 ký tự" minLength={8} autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} required /></label>
            <button className="tuc-primary" type="submit">{authMode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
            <p className="tuc-small-note">Bản giao diện bước đầu: chưa gửi mật khẩu đến máy chủ và chưa tạo phiên đăng nhập.</p>
          </form>
        </div>
      )}

      {tab === 'post' && (
        <div className="tuc-panel">
          <div className="tuc-panel-title">
            <div><p className="tuc-kicker">ĐĂNG BÁN TẠI ĐÀ NẴNG</p><h3>{editingId === null ? 'Thông tin tin đăng' : 'Chỉnh sửa tin đăng'}</h3></div>
            {editingId !== null && <button className="tuc-text-button" type="button" onClick={resetListingForm}>Hủy chỉnh sửa</button>}
          </div>
          <form className="tuc-form tuc-listing-form" onSubmit={handleListingSubmit}>
            <label className="tuc-full">Tiêu đề tin đăng<input value={title} onChange={(event) => setTitle(event.target.value)} minLength={8} maxLength={100} placeholder="Ví dụ: iPhone 13 128GB còn tốt" required /></label>
            <label>Danh mục<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Giá bán (VNĐ)<input type="number" min="0" step="1000" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="3500000" required /></label>
            <label className="tuc-full">Địa điểm<input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Quận Hải Châu, Đà Nẵng" required /></label>
            <label className="tuc-full">Mô tả<textarea value={description} onChange={(event) => setDescription(event.target.value)} minLength={20} maxLength={2000} rows={5} placeholder="Mô tả tình trạng, đặc điểm và thông tin cần thiết..." required /></label>
            <label className="tuc-full">Hình ảnh<input name="images" type="file" accept="image/png,image/jpeg,image/webp" multiple /></label>
            <p className="tuc-small-note tuc-full">Ảnh được chọn mới hiển thị tên tệp trong bản xem thử; chức năng tải và lưu ảnh lên máy chủ sẽ tích hợp sau.</p>
            <button className="tuc-primary tuc-full" type="submit">{editingId === null ? 'Đăng tin xem thử' : 'Lưu thay đổi xem thử'}</button>
          </form>
        </div>
      )}

      {tab === 'mine' && (
        <div className="tuc-panel">
          <div className="tuc-panel-title"><div><p className="tuc-kicker">QUẢN LÝ BÀI ĐĂNG</p><h3>Tin của tôi</h3></div><button className="tuc-primary tuc-compact" type="button" onClick={() => { resetListingForm(); setTab('post') }}>+ Đăng tin mới</button></div>
          {listings.length === 0 ? (
            <div className="tuc-empty"><span aria-hidden="true">▧</span><h4>Bạn chưa có tin đăng nào</h4><p>Các tin bạn tạo sẽ xuất hiện tại đây để tiện theo dõi và chỉnh sửa.</p><button className="tuc-primary" type="button" onClick={() => setTab('post')}>Bắt đầu đăng tin</button></div>
          ) : (
            <div className="tuc-listing-list">
              {listings.map((listing) => (
                <article className="tuc-listing-card" key={listing.id}>
                  <div className="tuc-listing-symbol" aria-hidden="true">DM</div>
                  <div className="tuc-listing-info"><span className="tuc-status">{listing.status}</span><h4>{listing.title}</h4><strong>{listing.price.toLocaleString('vi-VN')} ₫</strong><p>{listing.category} · {listing.location}</p><p className="tuc-listing-description">{listing.description}</p>{listing.imageNames.length > 0 && <small>Ảnh đã chọn: {listing.imageNames.join(', ')}</small>}</div>
                  <div className="tuc-listing-actions"><button type="button" onClick={() => startEditing(listing)}>Sửa</button><button type="button" className="danger" onClick={() => deleteListing(listing.id)}>Xóa</button></div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
      <p className="tuc-demo-disclaimer">Lưu ý: Đây là bản dựng giao diện tương tác để kiểm thử luồng. Dữ liệu chỉ tồn tại trong bộ nhớ trang; xác thực, phân quyền, lưu PostgreSQL và upload ảnh thật cần tích hợp API chung của nhóm.</p>
    </section>
  )
}
