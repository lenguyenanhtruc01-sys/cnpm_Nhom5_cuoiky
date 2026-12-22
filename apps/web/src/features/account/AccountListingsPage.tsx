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
import { listingHref } from '../../services/listing-link.ts'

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

interface SellerContact {
  id: string
  listingId: string
  listingTitle: string
  buyerName: string
  buyerPhone: string
  message: string
  createdAt: string
}

interface MyContactsResponse {
  items: SellerContact[]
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

export function AccountListingsPage({
  initialTab = 'account',
}: {
  initialTab?: Tab
}) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const [authMode, setAuthMode] = useState<AuthMode>('login')

  useEffect(() => {
    setTab(initialTab)
    clearMessages()
  }, [initialTab])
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

  // Dữ liệu hồ sơ.
  const [profileName, setProfileName] = useState('')
  const [profilePhone, setProfilePhone] = useState('')

  // Dữ liệu tin đăng.
  const [listings, setListings] = useState<Listing[]>([])
  const [contacts, setContacts] = useState<SellerContact[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [location, setLocation] = useState('')
  const [streetAddress, setStreetAddress] = useState('')
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [existingImages, setExistingImages] = useState<string[]>([])
  const [details, setDetails] = useState<Record<string, string>>({})

  async function loadMyListings() {
    const token = getAuthToken()

    if (!token) {
      setListings([])
      setContacts([])
      return
    }

    const [listingsResult, contactsResult] = await Promise.all([
      requestApi<MyListingsResponse>('/api/listings/mine', {
        method: 'GET',
        token,
      }),
      requestApi<MyContactsResponse>('/api/listings/contacts/mine', {
        method: 'GET',
        token,
      }).catch(() => ({ items: [] as SellerContact[] })),
    ])

    setListings(listingsResult.items)
    setContacts(contactsResult.items)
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

        const [listingsResult, contactsResult] = await Promise.all([
          requestApi<MyListingsResponse>('/api/listings/mine', {
            method: 'GET',
            token,
          }),
          requestApi<MyContactsResponse>('/api/listings/contacts/mine', {
            method: 'GET',
            token,
          }).catch(() => ({ items: [] as SellerContact[] })),
        ])

        if (active) {
          setListings(listingsResult.items)
          setContacts(contactsResult.items)
        }
      } catch {
        if (active) {
          clearAuthToken()
          setCurrentUser(null)
          setListings([])
          setContacts([])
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

      if (user.vaiTro === 'quan_tri_vien') {
        window.location.hash = 'admin'
        return
      }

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
      setOtpRequested(true)
      setNotice(result.message)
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

const DANANG_WARDS_BY_DISTRICT: Record<string, string[]> = {
  'Hải Châu': [
    'Hải Châu I',
    'Hải Châu II',
    'Thạch Thang',
    'Thanh Bình',
    'Thuận Phước',
    'Bình Hiên',
    'Bình Thuận',
    'Hòa Thuận Đông',
    'Hòa Thuận Tây',
    'Nam Dương',
    'Phước Ninh',
    'Hòa Cường Bắc',
    'Hòa Cường Nam',
  ],
  'Thanh Khê': [
    'Thanh Khê Đông',
    'Thanh Khê Tây',
    'Xuân Hà',
    'Tam Thuận',
    'Tân Chính',
    'Chính Gián',
    'Thạc Gián',
    'Vĩnh Trung',
    'An Khê',
    'Hòa Khê',
  ],
  'Sơn Trà': [
    'An Hải Bắc',
    'An Hải Đông',
    'An Hải Tây',
    'Mân Thái',
    'Nại Hiên Đông',
    'Phước Mỹ',
    'Thọ Quang',
  ],
  'Ngũ Hành Sơn': ['Mỹ An', 'Khuê Mỹ', 'Hòa Hải', 'Hòa Quý'],
  'Liên Chiểu': [
    'Hòa Minh',
    'Hòa Khánh Bắc',
    'Hòa Khánh Nam',
    'Hòa Hiệp Bắc',
    'Hòa Hiệp Nam',
  ],
  'Cẩm Lệ': [
    'Khuê Trung',
    'Hòa Thọ Đông',
    'Hòa Thọ Tây',
    'Hòa An',
    'Hòa Phát',
    'Hòa Xuân',
  ],
  'Hòa Vang': [
    'Hòa Tiến',
    'Hòa Châu',
    'Hòa Phước',
    'Hòa Khương',
    'Hòa Nhơn',
    'Hòa Phong',
    'Hòa Phú',
    'Hòa Sơn',
    'Hòa Ninh',
    'Hòa Liên',
    'Hòa Bắc',
  ],
}

const DANANG_DISTRICTS = Object.keys(DANANG_WARDS_BY_DISTRICT)

function parseDistrictAndWard(locationText: string): {
  district: string
  ward: string
} {
  const parts = locationText
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
  for (const district of DANANG_DISTRICTS) {
    const idx = parts.findIndex((p) => p.toLowerCase() === district.toLowerCase())
    if (idx !== -1) {
      const possibleWard = idx > 0 ? parts[idx - 1] ?? '' : ''
      const wards = DANANG_WARDS_BY_DISTRICT[district] ?? []
      const matchedWard =
        wards.find((w) => w.toLowerCase() === possibleWard.toLowerCase()) ?? ''
      return { district, ward: matchedWard }
    }
  }
  return { district: '', ward: '' }
}

function buildLocationString(district: string, ward: string): string {
  if (!district) return ''
  return ward ? `${ward}, ${district}, Đà Nẵng` : `${district}, Đà Nẵng`
}

interface DetailFieldConfig {
  key: string
  label: string
  required?: boolean
  options?: string[]
  placeholder?: string
}

const CATEGORY_DETAIL_FIELDS: Record<string, DetailFieldConfig[]> = {
  'Đồ điện tử': [
    {
      key: 'Tình trạng',
      label: 'Tình trạng',
      required: true,
      options: [
        'Mới 100%',
        'Đã sử dụng (chưa sửa chữa)',
        'Đã sử dụng (đã sửa chữa)',
      ],
    },
    {
      key: 'Hãng',
      label: 'Hãng',
      required: true,
      options: ['Apple', 'Samsung', 'Oppo', 'Xiaomi', 'Dell', 'Asus', 'Lenovo', 'Sony', 'Khác'],
    },
    {
      key: 'Dòng máy',
      label: 'Dòng máy',
      required: true,
      placeholder: 'Ví dụ: iPhone 14 Pro, Redmi Note 13, MacBook Air M1',
    },
    {
      key: 'Xuất xứ',
      label: 'Xuất xứ',
      options: ['Chính hãng VN/A', 'Xách tay', 'Việt Nam', 'Trung Quốc', 'Khác'],
    },
    {
      key: 'Màu sắc',
      label: 'Màu sắc',
      options: ['Đen', 'Trắng', 'Xanh dương', 'Bạc', 'Vàng', 'Tím', 'Xám', 'Khác'],
    },
    {
      key: 'Dung lượng',
      label: 'Dung lượng',
      options: ['64GB', '128GB', '256GB', '512GB', '1TB', 'Khác'],
    },
    {
      key: 'Chính sách bảo hành',
      label: 'Chính sách bảo hành',
      options: ['Còn bảo hành hãng', 'Bảo hành người bán 7 ngày', 'Hết bảo hành'],
    },
  ],
  'Xe cộ': [
    {
      key: 'Tình trạng',
      label: 'Tình trạng',
      required: true,
      options: ['Mới', 'Đã sử dụng'],
    },
    {
      key: 'Hãng xe',
      label: 'Hãng xe',
      required: true,
      options: ['Honda', 'Yamaha', 'Suzuki', 'VinFast', 'Piaggio', 'Giant', 'Khác'],
    },
    {
      key: 'Dòng xe',
      label: 'Dòng xe',
      required: true,
      placeholder: 'Ví dụ: Vision, Exciter 150, Wave Alpha',
    },
    {
      key: 'Năm đăng ký',
      label: 'Năm đăng ký',
      options: ['2025', '2024', '2023', '2022', '2021', '2020', 'Trước 2020'],
    },
    {
      key: 'Số Km đã đi',
      label: 'Số Km đã đi',
      placeholder: 'Ví dụ: 14.000 km',
    },
  ],
  'Bất động sản': [
    {
      key: 'Loại hình',
      label: 'Loại hình',
      required: true,
      options: ['Phòng trọ', 'Căn hộ mini', 'Nhà nguyên căn', 'Đất nền'],
    },
    {
      key: 'Diện tích',
      label: 'Diện tích (m²)',
      required: true,
      placeholder: 'Ví dụ: 28 m²',
    },
    {
      key: 'Nội thất',
      label: 'Nội thất',
      options: ['Full nội thất', 'Nội thất cơ bản', 'Nhà trống'],
    },
    {
      key: 'Giấy tờ pháp lý',
      label: 'Giấy tờ pháp lý',
      options: ['Sổ đỏ / Sổ hồng', 'Hợp đồng thuê', 'Giấy tờ hợp lệ khác'],
    },
  ],
  'Đồ gia dụng': [
    {
      key: 'Tình trạng',
      label: 'Tình trạng',
      required: true,
      options: ['Mới 100%', 'Như mới (95-99%)', 'Đã sử dụng'],
    },
    {
      key: 'Thương hiệu',
      label: 'Thương hiệu',
      placeholder: 'Ví dụ: Toshiba, Electrolux, Panasonic',
    },
    {
      key: 'Bảo hành',
      label: 'Bảo hành',
      options: ['Còn bảo hành', 'Hết bảo hành'],
    },
  ],
  'Thời trang': [
    {
      key: 'Tình trạng',
      label: 'Tình trạng',
      required: true,
      options: ['Mới còn tag', 'Mặc 1-2 lần', 'Đã sử dụng'],
    },
    {
      key: 'Kích cỡ',
      label: 'Kích cỡ (Size)',
      placeholder: 'Ví dụ: Size M, Size 41',
    },
    {
      key: 'Thương hiệu',
      label: 'Thương hiệu',
      placeholder: 'Ví dụ: Uniqlo, Nike, Adidas',
    },
  ],
  'Sách & Học tập': [
    {
      key: 'Tình trạng',
      label: 'Tình trạng',
      required: true,
      options: ['Sách mới 100%', 'Sách cũ sạch đẹp', 'Có ghi chú nhẹ'],
    },
    {
      key: 'Lĩnh vực',
      label: 'Lĩnh vực / Môn học',
      placeholder: 'Ví dụ: CNTT, Kinh tế, Ngoại ngữ',
    },
  ],
}

function formatDotPrice(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

function parseDotPrice(formatted: string): number {
  const digits = formatted.replace(/\D/g, '')
  return digits ? Number(digits) : Number.NaN
}

  function startEdit(listing: Listing) {
    setEditingId(listing.id)
    setTitle(listing.title)
    setDescription(listing.description)
    setPrice(formatDotPrice(String(listing.price)))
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

    const numericPrice = parseDotPrice(price)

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

      const detailEntries = Object.entries(details).filter(
        ([, val]) => val.trim().length > 0,
      )
      const detailSummary =
        detailEntries.length > 0 && !description.includes('--- Thông tin chi tiết ---')
          ? `\n\n--- Thông tin chi tiết ---\n${detailEntries.map(([k, v]) => `• ${k}: ${v}`).join('\n')}`
          : ''

      const fullLocation = streetAddress.trim()
        ? `${streetAddress.trim()}, ${location.trim()}`
        : location.trim()

      const body = {
        title: title.trim(),
        description: `${description.trim()}${detailSummary}`,
        price: numericPrice,
        category,
        location: fullLocation,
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

  const headingMap: Record<Tab, { kicker: string; title: string; desc: string }> = {
    account: {
      kicker: 'TÀI KHOẢN CÁ NHÂN',
      title: 'Tài khoản của bạn',
      desc: 'Đăng nhập, đăng ký hoặc cập nhật thông tin cá nhân.',
    },
    post: {
      kicker: 'ĐĂNG TIN MUA BÁN',
      title: editingId ? 'Chỉnh sửa tin đăng' : 'Đăng tin mới',
      desc: 'Nhập thông tin sản phẩm, giá bán và địa điểm tại Đà Nẵng.',
    },
    mine: {
      kicker: 'QUẢN LÝ TIN ĐĂNG',
      title: `Tin của tôi (${listings.length})`,
      desc: 'Theo dõi trạng thái duyệt, chỉnh sửa hoặc xóa tin đăng của bạn.',
    },
  }
  const heading = headingMap[tab]

  return (
    <section className="tuc-module" id="tai-khoan">
      <div className="tuc-module-heading">
        <p className="tuc-kicker">{heading.kicker}</p>
        <h2>{heading.title}</h2>
        <p>{heading.desc}</p>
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
                    Nhập email tài khoản để yêu cầu mã đặt lại mật khẩu.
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
                    Nhập mã OTP đã được cấp ở môi trường kiểm thử.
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
                  {authMode === 'login' ? 'Email hoặc tên đăng nhập' : 'Email'}
                  <input
                    type={authMode === 'login' ? 'text' : 'email'}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    placeholder={
                      authMode === 'login'
                        ? 'Nhập email hoặc tên đăng nhập'
                        : 'name@example.com'
                    }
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
                  onChange={(event) => {
                    setCategory(event.target.value)
                    setDetails({})
                  }}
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
                  type="text"
                  inputMode="numeric"
                  value={price}
                  onChange={(event) => setPrice(formatDotPrice(event.target.value))}
                  required
                  placeholder="Ví dụ: 2.000.000"
                />
              </label>

              <div className="tuc-full tuc-location-selects">
                <label>
                  Quận / Huyện (Đà Nẵng)
                  <select
                    value={parseDistrictAndWard(location).district}
                    onChange={(event) => {
                      const nextDistrict = event.target.value
                      setLocation(buildLocationString(nextDistrict, ''))
                    }}
                    required
                  >
                    <option value="">-- Chọn Quận / Huyện --</option>
                    {DANANG_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Phường / Xã
                  <select
                    value={parseDistrictAndWard(location).ward}
                    onChange={(event) => {
                      const { district } = parseDistrictAndWard(location)
                      setLocation(buildLocationString(district, event.target.value))
                    }}
                    disabled={!parseDistrictAndWard(location).district}
                  >
                    <option value="">-- Tất cả phường / xã --</option>
                    {(
                      DANANG_WARDS_BY_DISTRICT[
                        parseDistrictAndWard(location).district
                      ] ?? []
                    ).map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="tuc-full">
                Địa chỉ chi tiết (Số nhà, tên đường)
                <input
                  value={streetAddress}
                  onChange={(event) => setStreetAddress(event.target.value)}
                  placeholder="Ví dụ: 120 Nguyễn Lương Bằng"
                />
              </label>

              {(CATEGORY_DETAIL_FIELDS[category] ?? []).length > 0 && (
                <div className="tuc-full tuc-detail-box">
                  <p className="tuc-detail-title">Thông tin chi tiết ({category})</p>
                  <div className="tuc-detail-grid">
                    {(CATEGORY_DETAIL_FIELDS[category] ?? []).map((field) => (
                      <label key={field.key}>
                        <span>
                          {field.label}
                          {field.required ? ' *' : ''}
                        </span>
                        {field.options ? (
                          <select
                            value={details[field.key] ?? ''}
                            onChange={(event) =>
                              setDetails((prev) => ({
                                ...prev,
                                [field.key]: event.target.value,
                              }))
                            }
                            required={field.required}
                          >
                            <option value="">-- Chọn {field.label.toLowerCase()} --</option>
                            {field.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            value={details[field.key] ?? ''}
                            onChange={(event) =>
                              setDetails((prev) => ({
                                ...prev,
                                [field.key]: event.target.value,
                              }))
                            }
                            required={field.required}
                            placeholder={field.placeholder ?? `Nhập ${field.label.toLowerCase()}`}
                          />
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              )}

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

                    <h4>
                      {listing.status === 'approved' ? (
                        <a href={listingHref(listing.id)} className="tuc-listing-title-link">
                          {listing.title}
                        </a>
                      ) : (
                        listing.title
                      )}
                    </h4>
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
                    {listing.status === 'approved' && (
                      <a
                        href={listingHref(listing.id)}
                        className="tuc-view-link"
                      >
                        Xem tin
                      </a>
                    )}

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

          {currentUser && (
            <div className="tuc-contacts-section">
              <div className="tuc-panel-title">
                <div>
                  <h3>Tin nhắn từ người mua ({contacts.length})</h3>
                  <p className="tuc-muted">
                    Các lời nhắn liên hệ được gửi tới tin đăng của bạn.
                  </p>
                </div>
              </div>

              {contacts.length === 0 ? (
                <p className="tuc-muted">
                  Chưa có tin nhắn liên hệ nào từ người mua.
                </p>
              ) : (
                <div className="tuc-contact-list">
                  {contacts.map((contact) => (
                    <article className="tuc-contact-card" key={contact.id}>
                      <div className="tuc-contact-head">
                        <span className="tuc-contact-buyer">
                          {contact.buyerName}
                        </span>
                        <a
                          href={`tel:${contact.buyerPhone}`}
                          className="tuc-contact-phone"
                        >
                          {contact.buyerPhone}
                        </a>
                      </div>
                      <p className="tuc-contact-listing">
                        Quan tâm tin:{' '}
                        <a
                          href={listingHref(contact.listingId)}
                          className="tuc-listing-title-link"
                        >
                          {contact.listingTitle}
                        </a>
                      </p>
                      <p className="tuc-contact-message">{contact.message}</p>
                      <small>Gửi lúc: {formatDate(contact.createdAt)}</small>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  )
}