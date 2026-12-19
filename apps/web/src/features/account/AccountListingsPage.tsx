import { useEffect, useState, type FormEvent } from 'react'
import './account-listings.css'
import {
  clearAuthToken,
  getAuthToken,
  getCurrentUser,
  login,
  logout,
  register,
  requestPasswordReset,
  resetPassword,
  updateProfile,
  type User,
} from '../../services/auth.ts'
import { requestApi } from '../../services/api.ts'

type Tab = 'account' | 'post' | 'mine'
type AuthMode = 'login' | 'register'
type ListingStatus =
  | 'approved'
  | 'pending'
  | 'rejected'
  | 'hidden'
  | 'deleted'

interface Listing {
  id: string
  status: ListingStatus
  rejectionReason?: string
  title: string
  price: number
  description: string
  category: string
  location: string
  createdAt: string
  images: string[]
}

interface MyListingsResponse {
  items: Listing[]
}

interface ListingResponse extends Listing {}

interface UploadResponse {
  fileName: string
  url: string
}

const categories = [
  'Xe cộ',
  'Đồ điện tử',
  'Đồ gia dụng',
  'Thời trang',
  'Bất động sản',
  'Sách & Học tập',
]

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Không thể đọc tệp hình ảnh.'))
      }
    }

    reader.onerror = () => reject(new Error('Đọc hình ảnh thất bại.'))
    reader.readAsDataURL(file)
  })
}

async function uploadImage(file: File): Promise<string> {
  const token = getAuthToken()

  if (!token) {
    throw new Error('Bạn cần đăng nhập để tải ảnh lên.')
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error(`Ảnh "${file.name}" vượt quá dung lượng 5 MB.`)
  }

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
  ]

  if (!allowedTypes.includes(file.type)) {
    throw new Error(`Ảnh "${file.name}" không đúng định dạng hỗ trợ.`)
  }

  const dataUrl = await readFileAsDataUrl(file)

  const result = await requestApi<UploadResponse>('/api/uploads', {
    method: 'POST',
    token,
    body: { dataUrl },
  })

  return result.url
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('vi-VN').format(price) + ' đ'
}

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('vi-VN')
}

function getStatusLabel(status: ListingStatus): string {
  const labels: Record<ListingStatus, string> = {
    approved: 'Đã duyệt',
    pending: 'Chờ duyệt',
    rejected: 'Bị từ chối',
    hidden: 'Đang ẩn',
    deleted: 'Đã xóa',
  }

  return labels[status] ?? status
}

export function AccountListingsPage() {
  const [tab, setTab] = useState<Tab>(() =>
    new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('tab') === 'post'
      ? 'post'
      : 'account',
  )
  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Dữ liệu đăng nhập, đăng ký.
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  // Dữ liệu quên mật khẩu.
  const [forgotMode, setForgotMode] = useState(false)
  const [otpRequested, setOtpRequested] = useState(false)
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [demoOtp, setDemoOtp] = useState('')

  // Dữ liệu hồ sơ.
  const [profileName, setProfileName] = useState('')
  const [profilePhone, setProfilePhone] = useState('')

  // Dữ liệu tin đăng.
  const [listings, setListings] = useState<Listing[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [location, setLocation] = useState('')
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [existingImages, setExistingImages] = useState<string[]>([])

  async function loadMyListings() {
    const token = getAuthToken()

    if (!token) {
      setListings([])
      return
    }

    const result = await requestApi<MyListingsResponse>(
      '/api/listings/mine',
      {
        method: 'GET',
        token,
      },
    )

    setListings(result.items)
  }

  // Kiểm tra phiên đăng nhập khi mở trang.
  useEffect(() => {
    let active = true

    async function checkLogin() {
      const token = getAuthToken()

      if (!token) {
        return
      }

      try {
        const user = await getCurrentUser()

        if (!active) return

        setCurrentUser(user)
        setProfileName(user.hoTen)
        setProfilePhone(user.soDienThoai ?? '')

        const result = await requestApi<MyListingsResponse>(
          '/api/listings/mine',
          { method: 'GET', token },
        )

        if (active) {
          setListings(result.items)
        }
      } catch {
        if (active) {
          clearAuthToken()
          setCurrentUser(null)
          setListings([])
        }
      }
    }

    void checkLogin()

    return () => {
      active = false
    }
  }, [])

  function clearMessages() {
    setNotice('')
    setError('')
  }

  function showError(reason: unknown) {
    setError(
      reason instanceof Error
        ? reason.message
        : 'Đã xảy ra lỗi. Vui lòng thử lại.',
    )
    setNotice('')
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessages()
    setBusy(true)

    try {
      let user: User

      if (authMode === 'register') {
        user = await register({
          hoTen: fullName,
          email,
          soDienThoai: phone,
          matKhau: password,
        })
        setNotice('Đăng ký tài khoản thành công!')
      } else {
        user = await login({ email, matKhau: password })
        setNotice('Đăng nhập thành công!')
      }

      setCurrentUser(user)
      setProfileName(user.hoTen)
      setProfilePhone(user.soDienThoai ?? '')
      setPassword('')

      await loadMyListings()
    } catch (reason) {
      showError(reason)
    } finally {
      setBusy(false)
    }
  }

  async function handleRequestOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessages()
    setBusy(true)

    try {
      const result = await requestPasswordReset(email)

      setDemoOtp(result.demoOtp)
      setOtpRequested(true)
      setNotice(
        'Mã OTP mô phỏng đã được tạo. Dùng mã hiển thị bên dưới để đặt lại mật khẩu.',
      )
    } catch (reason) {
      showError(reason)
    } finally {
      setBusy(false)
    }
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessages()

    if (newPassword.length < 8) {
      setError('Mật khẩu mới phải có ít nhất 8 ký tự.')
      return
    }

    setBusy(true)

    try {
      await resetPassword(email, otp, newPassword)

      setForgotMode(false)
      setOtpRequested(false)
      setOtp('')
      setNewPassword('')
      setDemoOtp('')
      setPassword('')
      setNotice('Đặt lại mật khẩu thành công. Bạn có thể đăng nhập.')
    } catch (reason) {
      showError(reason)
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    clearMessages()
    setBusy(true)

    try {
      await logout()
      setCurrentUser(null)
      setListings([])
      setTab('account')
      setAuthMode('login')
      setForgotMode(false)
      setNotice('Bạn đã đăng xuất.')
    } catch (reason) {
      showError(reason)
    } finally {
      setBusy(false)
    }
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessages()
    setBusy(true)

    try {
      const user = await updateProfile({
        hoTen: profileName,
        soDienThoai: profilePhone,
      })

      setCurrentUser(user)
      setProfileName(user.hoTen)
      setProfilePhone(user.soDienThoai ?? '')
      setNotice('Cập nhật thông tin cá nhân thành công.')
    } catch (reason) {
      showError(reason)
    } finally {
      setBusy(false)
    }
  }

  function resetListingForm() {
    setEditingId(null)
    setTitle('')
    setDescription('')
    setPrice('')
    setCategory(categories[0])
    setLocation('')
    setSelectedImages([])
    setExistingImages([])
  }

  function startEdit(listing: Listing) {
    setEditingId(listing.id)
    setTitle(listing.title)
    setDescription(listing.description)
    setPrice(String(listing.price))
    setCategory(listing.category)
    setLocation(listing.location)
    setExistingImages(listing.images ?? [])
    setSelectedImages([])
    setTab('post')
    clearMessages()
  }

  async function handleListingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessages()

    if (!currentUser) {
      setError('Bạn cần đăng nhập trước khi đăng tin.')
      setTab('account')
      return
    }

    if (title.trim().length < 8) {
      setError('Tiêu đề phải có ít nhất 8 ký tự.')
      return
    }

    if (description.trim().length < 10) {
      setError('Mô tả phải có ít nhất 10 ký tự.')
      return
    }

    if (!category || !location.trim()) {
      setError('Vui lòng chọn danh mục và nhập địa điểm.')
      return
    }

    const numericPrice = Number(price)

    if (!Number.isFinite(numericPrice) || numericPrice < 0 || price.trim() === '') {
      setError('Vui lòng nhập giá hợp lệ, không được nhỏ hơn 0.')
      return
    }

    setBusy(true)

    try {
      // Tải ảnh lên máy chủ trước khi gửi dữ liệu tin đăng.
      const uploadedImages: string[] = []

      for (const file of selectedImages) {
        const imageUrl = await uploadImage(file)
        uploadedImages.push(imageUrl)
      }

      const images = [...existingImages, ...uploadedImages]
      const token = getAuthToken()

      if (!token) {
        throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
      }

      const body = {
        title: title.trim(),
        description: description.trim(),
        price: numericPrice,
        category,
        location: location.trim(),
        images,
      }

      if (editingId) {
        await requestApi<ListingResponse>(
          `/api/listings/${editingId}`,
          {
            method: 'PATCH',
            token,
            body,
          },
        )

        setNotice('Cập nhật tin đăng thành công. Tin được chuyển về trạng thái chờ duyệt.')
      } else {
        await requestApi<ListingResponse>('/api/listings', {
          method: 'POST',
          token,
          body,
        })

        setNotice('Đăng tin thành công. Tin đang chờ quản trị viên duyệt.')
      }

      resetListingForm()
      await loadMyListings()
      setTab('mine')
    } catch (reason) {
      showError(reason)
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteListing(listing: Listing) {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa tin "${listing.title}" không?`,
    )

    if (!confirmed) return

    clearMessages()
    setBusy(true)

    try {
      const token = getAuthToken()

      if (!token) {
        throw new Error('Bạn cần đăng nhập lại.')
      }

      await requestApi<{ message?: string }>(
        `/api/listings/${listing.id}`,
        {
          method: 'DELETE',
          token,
        },
      )

      setListings((current) =>
        current.filter((item) => item.id !== listing.id),
      )
      setNotice('Đã xóa tin đăng.')
    } catch (reason) {
      showError(reason)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="tuc-module" id="tai-khoan">
      <div className="tuc-module-heading">
        <p className="tuc-kicker">DÀNH CHO NGƯỜI DÙNG</p>
        <h2>Tài khoản và tin đăng</h2>
        <p>Quản lý thông tin cá nhân và các tin mua bán của bạn.</p>
      </div>

      <div className="tuc-tabs">
        <button
          type="button"
          className={`tuc-tab ${tab === 'account' ? 'active' : ''}`}
          onClick={() => {
            setTab('account')
            clearMessages()
          }}
        >
          Tài khoản
        </button>

        <button
          type="button"
          className={`tuc-tab ${tab === 'post' ? 'active' : ''}`}
          onClick={() => {
            setTab('post')
            clearMessages()
          }}
        >
          Đăng tin
        </button>

        <button
          type="button"
          className={`tuc-tab ${tab === 'mine' ? 'active' : ''}`}
          onClick={() => {
            setTab('mine')
            clearMessages()
            if (currentUser) {
              void loadMyListings().catch(showError)
            }
          }}
        >
          Tin của tôi <span>{listings.length}</span>
        </button>
      </div>

      {notice && <p className="tuc-notice">{notice}</p>}
      {error && <p className="tuc-notice tuc-error">{error}</p>}

      {tab === 'account' && (
        <div className="tuc-panel">
          {currentUser ? (
            <>
              <div className="tuc-panel-title">
                <div>
                  <h3>Thông tin cá nhân</h3>
                  <p className="tuc-muted">
                    Xin chào {currentUser.hoTen}. Cập nhật thông tin liên hệ của bạn.
                  </p>
                </div>

                <button
                  type="button"
                  className="tuc-text-button"
                  onClick={() => void handleLogout()}
                  disabled={busy}
                >
                  Đăng xuất
                </button>
              </div>

              <form className="tuc-form" onSubmit={handleProfileSubmit}>
                <label>
                  Họ và tên
                  <input
                    value={profileName}
                    onChange={(event) => setProfileName(event.target.value)}
                    required
                    minLength={2}
                  />
                </label>

                <label>
                  Email
                  <input value={currentUser.email} disabled />
                </label>

                <label>
                  Số điện thoại
                  <input
                    value={profilePhone}
                    onChange={(event) => setProfilePhone(event.target.value)}
                    placeholder="Nhập số điện thoại"
                  />
                </label>

                <button className="tuc-primary" type="submit" disabled={busy}>
                  {busy ? 'Đang xử lý...' : 'Lưu thông tin'}
                </button>
              </form>
            </>
          ) : forgotMode ? (
            <>
              <div className="tuc-panel-title">
                <div>
                  <h3>Quên mật khẩu</h3>
                  <p className="tuc-muted">
                    Nhập email tài khoản để nhận mã OTP mô phỏng.
                  </p>
                </div>
              </div>

              {!otpRequested ? (
                <form className="tuc-form" onSubmit={handleRequestOtp}>
                  <label>
                    Email đăng ký
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </label>

                  <button className="tuc-primary" type="submit" disabled={busy}>
                    {busy ? 'Đang xử lý...' : 'Tạo mã OTP'}
                  </button>
                </form>
              ) : (
                <form className="tuc-form" onSubmit={handleResetPassword}>
                  <p className="tuc-notice">
                    Mã OTP demo của bạn: <strong>{demoOtp}</strong>
                    <br />
                    Mã có hiệu lực trong 5 phút.
                  </p>

                  <label>
                    Mã OTP
                    <input
                      value={otp}
                      onChange={(event) => setOtp(event.target.value)}
                      required
                      maxLength={6}
                      placeholder="Nhập mã OTP"
                    />
                  </label>

                  <label>
                    Mật khẩu mới
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      required
                      minLength={8}
                      placeholder="Ít nhất 8 ký tự"
                    />
                  </label>

                  <button className="tuc-primary" type="submit" disabled={busy}>
                    {busy ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
                  </button>
                </form>
              )}

              <button
                type="button"
                className="tuc-text-button"
                onClick={() => {
                  setForgotMode(false)
                  setOtpRequested(false)
                  setOtp('')
                  setNewPassword('')
                  setDemoOtp('')
                  clearMessages()
                }}
              >
                Quay lại đăng nhập
              </button>
            </>
          ) : (
            <div className="tuc-auth-panel">
              <div>
                <h3>
                  {authMode === 'login'
                    ? 'Chào mừng bạn trở lại!'
                    : 'Tạo tài khoản mới'}
                </h3>

                <p className="tuc-muted">
                  Đăng nhập hoặc đăng ký để đăng tin và quản lý tin mua bán của bạn.
                </p>

                <div className="tuc-mode-switch">
                  <button
                    type="button"
                    className={authMode === 'login' ? 'selected' : ''}
                    onClick={() => {
                      setAuthMode('login')
                      clearMessages()
                    }}
                  >
                    Đăng nhập
                  </button>

                  <button
                    type="button"
                    className={authMode === 'register' ? 'selected' : ''}
                    onClick={() => {
                      setAuthMode('register')
                      clearMessages()
                    }}
                  >
                    Đăng ký
                  </button>
                </div>
              </div>

              <form className="tuc-form" onSubmit={handleAuth}>
                {authMode === 'register' && (
                  <>
                    <label>
                      Họ và tên
                      <input
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        required
                        minLength={2}
                        placeholder="Nhập họ và tên"
                      />
                    </label>

                    <label>
                      Số điện thoại
                      <input
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        required
                        placeholder="Nhập số điện thoại"
                      />
                    </label>
                  </>
                )}

                <label>
                  Email
                  <input
                    type={authMode === 'login' ? 'text' : 'email'}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    placeholder="name@example.com"
                  />
                </label>

                <label>
                  Mật khẩu
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={8}
                    placeholder="Ít nhất 8 ký tự"
                  />
                </label>

                {authMode === 'login' && (
                  <button
                    type="button"
                    className="tuc-text-button"
                    onClick={() => {
                      setForgotMode(true)
                      clearMessages()
                    }}
                  >
                    Quên mật khẩu?
                  </button>
                )}

                <button className="tuc-primary" type="submit" disabled={busy}>
                  {busy
                    ? 'Đang xử lý...'
                    : authMode === 'login'
                      ? 'Đăng nhập'
                      : 'Tạo tài khoản'}
                </button>

                <p className="tuc-small-note">
                  Mật khẩu phải có ít nhất 8 ký tự.
                </p>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === 'post' && (
        <div className="tuc-panel">
          <div className="tuc-panel-title">
            <div>
              <h3>{editingId ? 'Chỉnh sửa tin đăng' : 'Đăng tin mua bán'}</h3>
              <p className="tuc-muted">
                Tin đăng mới hoặc tin được chỉnh sửa sẽ chuyển sang trạng thái chờ duyệt.
              </p>
            </div>
          </div>

          {!currentUser ? (
            <div className="tuc-empty">
              <span>🔐</span>
              <h4>Bạn chưa đăng nhập</h4>
              <p>Vui lòng đăng nhập trước khi tạo hoặc chỉnh sửa tin đăng.</p>
              <button
                type="button"
                className="tuc-primary"
                onClick={() => setTab('account')}
              >
                Đến trang đăng nhập
              </button>
            </div>
          ) : (
            <form
              className="tuc-form tuc-listing-form"
              onSubmit={handleListingSubmit}
            >
              <label className="tuc-full">
                Tiêu đề tin đăng
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  minLength={8}
                  placeholder="Ví dụ: Bán laptop Dell còn mới"
                />
              </label>

              <label>
                Danh mục
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  required
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Giá bán (VNĐ)
                <input
                  type="number"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  required
                  min="0"
                  placeholder="Nhập giá bán"
                />
              </label>

              <label className="tuc-full">
                Địa điểm
                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  required
                  placeholder="Quận/huyện, tỉnh/thành phố"
                />
              </label>

              <label className="tuc-full">
                Mô tả chi tiết
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  required
                  minLength={10}
                  rows={5}
                  placeholder="Mô tả tình trạng, đặc điểm và thông tin sản phẩm..."
                />
              </label>

              {existingImages.length > 0 && (
                <div className="tuc-full">
                  <p className="tuc-muted">Ảnh đã tải lên:</p>
                  <div className="tuc-image-preview">
                    {existingImages.map((imageUrl, index) => (
                      <div className="tuc-image-item" key={`${imageUrl}-${index}`}>
                        <img src={imageUrl} alt={`Ảnh tin đăng ${index + 1}`} />
                        <button
                          type="button"
                          onClick={() =>
                            setExistingImages((images) =>
                              images.filter((_, imageIndex) => imageIndex !== index),
                            )
                          }
                        >
                          Bỏ ảnh
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <label className="tuc-full">
                {editingId ? 'Chọn thêm ảnh (không bắt buộc)' : 'Hình ảnh sản phẩm'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={(event) =>
                    setSelectedImages(Array.from(event.target.files ?? []))
                  }
                />
              </label>

              {selectedImages.length > 0 && (
                <p className="tuc-small-note tuc-full">
                  Đã chọn {selectedImages.length} ảnh mới. Mỗi ảnh tối đa 5 MB.
                </p>
              )}

              <div className="tuc-full">
                <button className="tuc-primary" type="submit" disabled={busy}>
                  {busy
                    ? 'Đang tải ảnh và lưu tin...'
                    : editingId
                      ? 'Lưu chỉnh sửa'
                      : 'Đăng tin'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="tuc-text-button"
                    onClick={resetListingForm}
                    disabled={busy}
                  >
                    Hủy chỉnh sửa
                  </button>
                )}
              </div>

              <p className="tuc-small-note tuc-full">
                Hỗ trợ JPG, PNG, WEBP, GIF. Dung lượng tối đa 5 MB cho mỗi ảnh.
              </p>
            </form>
          )}
        </div>
      )}

      {tab === 'mine' && (
        <div className="tuc-panel">
          <div className="tuc-panel-title">
            <div>
              <h3>Tin đăng của tôi</h3>
              <p className="tuc-muted">
                Theo dõi trạng thái và quản lý các tin bạn đã đăng.
              </p>
            </div>

            {currentUser && (
              <button
                type="button"
                className="tuc-primary tuc-compact"
                onClick={() => {
                  resetListingForm()
                  setTab('post')
                  clearMessages()
                }}
              >
                + Đăng tin mới
              </button>
            )}
          </div>

          {!currentUser ? (
            <div className="tuc-empty">
              <span>🔐</span>
              <h4>Vui lòng đăng nhập</h4>
              <p>Đăng nhập để xem và quản lý các tin đăng của bạn.</p>
              <button
                type="button"
                className="tuc-primary"
                onClick={() => setTab('account')}
              >
                Đăng nhập
              </button>
            </div>
          ) : listings.length === 0 ? (
            <div className="tuc-empty">
              <span>🛍️</span>
              <h4>Bạn chưa có tin đăng nào</h4>
              <p>Hãy tạo tin đăng đầu tiên để giới thiệu sản phẩm của bạn.</p>
              <button
                type="button"
                className="tuc-primary"
                onClick={() => setTab('post')}
              >
                Đăng tin ngay
              </button>
            </div>
          ) : (
            <div className="tuc-listing-list">
              {listings.map((listing) => (
                <article className="tuc-listing-card" key={listing.id}>
                  <div className="tuc-listing-symbol">
                    {listing.images.length > 0 ? (
                      <img
                        src={listing.images[0]}
                        alt=""
                        className="tuc-listing-thumbnail"
                      />
                    ) : (
                      'TIN'
                    )}
                  </div>

                  <div className="tuc-listing-info">
                    <span className={`tuc-status tuc-status-${listing.status}`}>
                      {getStatusLabel(listing.status)}
                    </span>

                    <h4>{listing.title}</h4>
                    <strong>{formatPrice(listing.price)}</strong>
                    <p>
                      {listing.category} · {listing.location}
                    </p>
                    <p className="tuc-listing-description">
                      {listing.description}
                    </p>
                    <small>Ngày đăng: {formatDate(listing.createdAt)}</small>

                    {listing.status === 'rejected' && listing.rejectionReason && (
                      <p className="tuc-rejection-reason">
                        Lý do từ chối: {listing.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="tuc-listing-actions">
                    <button
                      type="button"
                      onClick={() => startEdit(listing)}
                      disabled={busy}
                    >
                      Sửa
                    </button>

                    <button
                      type="button"
                      className="danger"
                      onClick={() => void handleDeleteListing(listing)}
                      disabled={busy}
                    >
                      Xóa
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}