import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { listingHref } from '../../services/listing-link'
import '../../components/shared.css'
import './browse.css'

interface ListingSummary {
  id: string
  title: string
  price: number
  category: string
  location: string
  createdAt: string
  image: string | null
}

interface ListingsResponse {
  items: ListingSummary[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

type SortValue = 'newest' | 'oldest' | 'price_asc' | 'price_desc'
type Category = {
  value: string
  label: string
  tone: string
  icon: 'home' | 'car' | 'laptop' | 'sofa' | 'shirt' | 'book'
  children: string[]
}

// Tên danh mục khớp với dữ liệu mẫu và danh mục mặc định của API.
const categories: Category[] = [
  { value: 'Bất động sản', label: 'Bất động sản', tone: 'green', icon: 'home', children: ['Nhà bán', 'Phòng trọ', 'Đất nền', 'Căn hộ'] },
  { value: 'Xe cộ', label: 'Xe cộ', tone: 'blue', icon: 'car', children: ['Xe máy', 'Ô tô', 'Xe đạp', 'Xe điện'] },
  { value: 'Đồ điện tử', label: 'Điện tử', tone: 'blue', icon: 'laptop', children: ['Điện thoại', 'Laptop', 'Máy tính bảng', 'Máy ảnh'] },
  { value: 'Đồ gia dụng', label: 'Đồ gia dụng', tone: 'teal', icon: 'sofa', children: ['Nội thất', 'Đồ nhà bếp', 'Thiết bị gia đình'] },
  { value: 'Thời trang', label: 'Thời trang', tone: 'sky', icon: 'shirt', children: ['Quần áo', 'Giày dép', 'Túi xách'] },
  { value: 'Sách', label: 'Sách & Học tập', tone: 'orange', icon: 'book', children: ['Sách giáo khoa', 'Sách kỹ năng', 'Giáo trình'] },
]

const locations = ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Liên Chiểu', 'Ngũ Hành Sơn', 'Cẩm Lệ']

function readQuery() {
  const params = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  return {
    keyword: params.get('keyword') ?? '',
    category: params.get('category') ?? '',
    subcategory: params.get('subcategory') ?? '',
    location: params.get('location') ?? '',
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    sort: (params.get('sort') ?? 'newest') as SortValue,
  }
}

function formatMoney(value: number) {
  return `${value.toLocaleString('vi-VN')}đ`
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Mới đăng'
  const diff = Math.max(0, Date.now() - date.getTime())
  const hours = Math.floor(diff / 3_600_000)
  if (hours < 1) return 'Vừa đăng'
  if (hours < 24) return `${hours} giờ trước`
  return `${Math.floor(hours / 24)} ngày trước`
}

function CategoryIcon({ icon }: { icon: Category['icon'] }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...common}>
      {icon === 'home' && <><path d="m4 14 12-10 12 10"/><path d="M7 13v15h18V13M13 28V18h6v10"/></>}
      {icon === 'car' && <><path d="m5 19 2-7a3 3 0 0 1 3-2h12a3 3 0 0 1 3 2l2 7"/><path d="M4 19h24v5H4zM8 24v3m16-3v3"/><circle cx="9" cy="19" r="1.5"/><circle cx="23" cy="19" r="1.5"/></>}
      {icon === 'laptop' && <><rect x="7" y="5" width="18" height="16" rx="1.8"/><path d="M3 25h26l-2 3H5z"/></>}
      {icon === 'sofa' && <><path d="M6 16v-4a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v4"/><path d="M4 15a3 3 0 0 1 3 3v4h18v-4a3 3 0 0 1 3-3v10H4zM8 25v3m16-3v3"/></>}
      {icon === 'shirt' && <path d="m11 5-7 4 4 7 4-2v14h12V14l4 2 4-7-7-4-4 4h-6z"/>}
      {icon === 'book' && <><path d="M5 6h9a3 3 0 0 1 3 3v18a3 3 0 0 0-3-3H5z"/><path d="M27 6h-9a3 3 0 0 0-3 3v18a3 3 0 0 1 3-3h9z"/></>}
    </svg>
  )
}

function PinIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s6-6.2 6-10a6 6 0 1 0-12 0c0 3.8 6 10 6 10Z"/><circle cx="10" cy="8" r="2"/></svg>
}

function ClockIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M10 6v4l3 2"/></svg>
}

export function BrowsePage() {
  const [routeHash, setRouteHash] = useState(() => window.location.hash)
  const initial = useMemo(readQuery, [])
  const [keyword, setKeyword] = useState(initial.keyword)
  const [category, setCategory] = useState(initial.category)
  const [subcategory, setSubcategory] = useState(initial.subcategory)
  const [location, setLocation] = useState(initial.location)
  const [minPrice, setMinPrice] = useState(initial.minPrice)
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice)
  const [sort, setSort] = useState<SortValue>(initial.sort)
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListingsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAllLocations, setShowAllLocations] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [applied, setApplied] = useState(initial)
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({})

  const categoryIsInvalid = Boolean(applied.category && !categories.some((item) => item.value === applied.category))
  const activeCategory = categories.find((item) => item.value === category)
  const requestedSection = new URLSearchParams(routeHash.split('?')[1] ?? '').get('section')
  const activeNav = requestedSection === 'categories' ? 'categories' : requestedSection === 'listings' ? 'listings' : 'listings'

  useEffect(() => {
    const onHashChange = () => {
      const nextHash = window.location.hash
      setRouteHash(nextHash)
      if (nextHash.startsWith('#browse')) {
        const next = readQuery()
        setKeyword(next.keyword)
        setCategory(next.category)
        setSubcategory(next.subcategory)
        setLocation(next.location)
        setMinPrice(next.minPrice)
        setMaxPrice(next.maxPrice)
        setSort(next.sort)
        setPage(1)
        setApplied(next)
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    if (requestedSection !== 'categories' && requestedSection !== 'listings') return
    const targetId = requestedSection === 'categories' ? 'browse-categories' : 'browse-listings'
    window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }, [requestedSection])

  useEffect(() => {
    if (requestedSection !== 'categories') return
    const controller = new AbortController()

    void Promise.all(categories.map(async (item) => {
      const response = await fetch(`/api/listings?category=${encodeURIComponent(item.value)}&page=1&pageSize=1`, { signal: controller.signal })
      if (!response.ok) throw new Error('Không thể tải số lượng danh mục.')
      const body = (await response.json()) as { total?: number }
      return [item.value, body.total ?? 0] as const
    })).then((entries) => {
      if (!controller.signal.aborted) setCategoryCounts(Object.fromEntries(entries))
    }).catch(() => {
      if (!controller.signal.aborted) setCategoryCounts({})
    })

    return () => controller.abort()
  }, [requestedSection])

  useEffect(() => {
    if (categoryIsInvalid) {
      setData({ items: [], total: 0, page: 1, pageSize: 12, totalPages: 1 })
      setLoading(false)
      setError('')
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError('')
    const params = new URLSearchParams()
    if (applied.keyword.trim()) params.set('keyword', applied.keyword.trim())
    if (applied.category) params.set('category', applied.category)
    if (applied.subcategory) params.set('subcategory', applied.subcategory)
    if (applied.location) params.set('location', applied.location)
    if (applied.minPrice) params.set('minPrice', applied.minPrice)
    if (applied.maxPrice) params.set('maxPrice', applied.maxPrice)
    params.set('sort', applied.sort)
    params.set('page', String(page))
    params.set('pageSize', '12')

    fetch(`/api/listings?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        const body = (await response.json()) as ListingsResponse & { message?: string }
        if (!response.ok) throw new Error(body.message || 'Không thể tải tin đăng.')
        setData(body)
        if (requestedSection) params.set('section', requestedSection)
        window.history.replaceState(null, '', `#browse?${params.toString()}`)
      })
      .catch((caught: unknown) => {
        if (caught instanceof DOMException && caught.name === 'AbortError') return
        setError(caught instanceof Error ? caught.message : 'Không thể tải tin đăng. Vui lòng thử lại.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [applied, page, categoryIsInvalid])

  const applyFilters = (event?: FormEvent) => {
    event?.preventDefault()
    if (minPrice && (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) { setError('Giá tối thiểu phải là số không âm.'); return }
    if (maxPrice && (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)) { setError('Giá tối đa phải là số không âm.'); return }
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) { setError('Giá từ không được lớn hơn giá đến.'); return }
    setError('')
    setPage(1)
    setApplied({ keyword, category, subcategory, location, minPrice, maxPrice, sort })
  }

  const chooseCategory = (value: string) => {
    const next = category === value ? '' : value
    setCategory(next)
    setSubcategory('')
    setError('')
    setPage(1)
    setApplied((current) => ({ ...current, category: next, subcategory: '' }))
  }

  const changeSort = (value: SortValue) => {
    setError('')
    setSort(value)
    setPage(1)
    setApplied((current) => ({ ...current, sort: value }))
  }

  const reset = () => {
    setKeyword('')
    setCategory('')
    setSubcategory('')
    setLocation('')
    setMinPrice('')
    setMaxPrice('')
    setSort('newest')
    setApplied({ keyword: '', category: '', subcategory: '', location: '', minPrice: '', maxPrice: '', sort: 'newest' })
    setPage(1)
    setError('')
  }

  if (requestedSection === 'categories') {
    return (
      <div className="page-shell browse-shell">
        <SiteHeader active="categories" />
        <main className="categories-page">
          <section className="categories-hero">
            <p>Khám phá marketplace</p>
            <h1>Danh mục sản phẩm</h1>
            <span>Tìm nhanh món đồ bạn cần trong từng nhóm danh mục tại Đà Nẵng.</span>
          </section>
          <section className="category-directory" aria-label="Tất cả danh mục">
            {categories.map((item) => (
              <a
                key={item.value}
                className={`category-directory-card shortcut-${item.tone}`}
                href={`#browse?section=listings&category=${encodeURIComponent(item.value)}`}
              >
                <span className="category-directory-icon"><CategoryIcon icon={item.icon} /></span>
                <div>
                  <h2>{item.label}</h2>
                  <p>{categoryCounts[item.value] ?? '—'} tin đăng</p>
                </div>
                <span className="category-directory-arrow" aria-hidden="true">→</span>
              </a>
            ))}
          </section>
        </main>
        <SiteFooter />
      </div>
    )
  }

  const pageStart = data ? Math.max(1, Math.min(page - 2, data.totalPages - 4)) : 1
  const pageNumbers = data
    ? Array.from({ length: Math.min(data.totalPages, 5) }, (_, index) => pageStart + index)
    : []

  return (
    <div className="page-shell browse-shell">
      <SiteHeader active={activeNav} />
      <main className="browse-page">
        <section className="browse-banner" aria-label="Tìm kiếm tin đăng tại Đà Nẵng">
          <form className="browse-search" onSubmit={applyFilters}>
            <svg className="browse-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
            <input aria-label="Từ khóa tìm kiếm" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Bạn đang tìm gì tại Đà Nẵng?" />
            <span className="search-location"><PinIcon /> Đà Nẵng <span aria-hidden="true">⌄</span></span>
            <button className="search-submit" type="submit">Tìm kiếm</button>
          </form>
        </section>

        <section className="category-shortcuts" id="browse-categories" aria-label="Danh mục sản phẩm">
          {categories.map((item) => (
            <button key={item.value} type="button" className={`category-shortcut shortcut-${item.tone} ${category === item.value ? 'is-selected' : ''}`} onClick={() => chooseCategory(item.value)} aria-pressed={category === item.value}>
              <span className="category-shortcut-icon"><CategoryIcon icon={item.icon} /></span>
              <span>{item.label}</span>
            </button>
          ))}
        </section>

        <div className="browse-layout">
          <aside className="browse-sidebar">
            <div className="sidebar-title">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18l-7 8v7l-4 2v-9z" /></svg>
              <h2>Bộ lọc tìm kiếm</h2>
            </div>
            <form className="sidebar-form" onSubmit={applyFilters}>
              <label className="sidebar-label" htmlFor="browse-category">Danh mục</label>
              <select id="browse-category" className="ui-input" value={category} onChange={(event) => { setCategory(event.target.value); setSubcategory('') }}>
                <option value="">Tất cả danh mục</option>
                {categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>

              {activeCategory && <>
                <label className="sidebar-label" htmlFor="browse-subcategory">Danh mục con</label>
                <select id="browse-subcategory" className="ui-input" value={subcategory} onChange={(event) => setSubcategory(event.target.value)}>
                  <option value="">Tất cả {activeCategory.label.toLowerCase()}</option>
                  {activeCategory.children.map((child) => <option key={child} value={child}>{child}</option>)}
                </select>
              </>}

              <div className="sidebar-label">Khu vực</div>
              <div className="location-options">
                {(showAllLocations ? locations : locations.slice(0, 4)).map((item) => (
                  <label key={item} className="location-option">
                    <input type="checkbox" checked={location === item} onChange={() => setLocation(location === item ? '' : item)} />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
              <button className="show-locations" type="button" onClick={() => setShowAllLocations((value) => !value)}>{showAllLocations ? 'Thu gọn' : 'Xem thêm'} <span>{showAllLocations ? '⌃' : '⌄'}</span></button>

              <div className="sidebar-label price-label">Khoảng giá</div>
              <div className="price-inputs">
                <input className="ui-input" type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="Từ 1.000.000đ" aria-label="Giá thấp nhất" />
                <input className="ui-input" type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="Đến 50.000.000đ" aria-label="Giá cao nhất" />
              </div>
              <button className="ui-button ui-button-primary sidebar-submit" type="submit"><span aria-hidden="true">▼</span> Áp dụng</button>
              <button className="ui-button ui-button-outline sidebar-reset" type="button" onClick={reset}><span aria-hidden="true">↶</span> Đặt lại</button>
            </form>
          </aside>

          <section className="browse-results" id="browse-listings" aria-labelledby="results-title">
            <div className="results-heading-row">
              <div className="results-heading-copy">
                <div className="breadcrumbs"><a href="#home">Trang chủ</a><span>›</span><span>{activeCategory?.label ?? 'Tin đăng'}</span></div>
                <h1 id="results-title">Tin đăng {activeCategory ? `${activeCategory.label} tại Đà Nẵng` : 'tại Đà Nẵng'}</h1>
                <p>{data ? `Có ${data.total} kết quả phù hợp` : 'Đang cập nhật kết quả...'}</p>
              </div>
              <div className="results-tools">
                <label className="sort-select-wrap" htmlFor="browse-sort"><span className="sort-icon" aria-hidden="true">↕</span>
                  <select id="browse-sort" className="ui-input" value={sort} onChange={(event) => changeSort(event.target.value as SortValue)}>
                    <option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option><option value="price_asc">Giá tăng dần</option><option value="price_desc">Giá giảm dần</option>
                  </select>
                </label>
                <button type="button" className={`view-toggle ${viewMode === 'grid' ? 'active' : ''}`} aria-label="Hiển thị dạng lưới" aria-pressed={viewMode === 'grid'} onClick={() => setViewMode('grid')}><svg viewBox="0 0 20 20"><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="12" y="2" width="6" height="6" rx="1"/><rect x="2" y="12" width="6" height="6" rx="1"/><rect x="12" y="12" width="6" height="6" rx="1"/></svg></button>
                <button type="button" className={`view-toggle ${viewMode === 'list' ? 'active' : ''}`} aria-label="Hiển thị dạng danh sách" aria-pressed={viewMode === 'list'} onClick={() => setViewMode('list')}><svg viewBox="0 0 20 20"><path d="M7 4h11M7 10h11M7 16h11"/><circle cx="3" cy="4" r="1"/><circle cx="3" cy="10" r="1"/><circle cx="3" cy="16" r="1"/></svg></button>
              </div>
            </div>

            {loading && <div className="browse-state"><span className="loading-dot" />Đang tải tin đăng...</div>}
            {!loading && error && <div className="browse-state browse-state-error" role="alert"><strong>Chưa thể tải dữ liệu</strong><span>{error}</span><button className="ui-button ui-button-outline" type="button" onClick={() => setApplied({ ...applied })}>Thử lại</button></div>}
            {!loading && !error && categoryIsInvalid && <div className="browse-state"><strong>Danh mục không tồn tại</strong><span>Danh mục bạn chọn không hợp lệ. Vui lòng chọn danh mục khác.</span></div>}
            {!loading && !error && !categoryIsInvalid && data?.items.length === 0 && <div className="browse-state"><strong>Chưa tìm thấy tin đăng phù hợp</strong><span>Thử thay đổi từ khóa hoặc bỏ bớt điều kiện lọc nhé.</span><button className="ui-button ui-button-outline" type="button" onClick={reset}>Xóa bộ lọc</button></div>}
            {!loading && !error && data && data.items.length > 0 && <div className={`browse-grid ${viewMode === 'list' ? 'browse-list-view' : ''}`}>
              {data.items.map((item) => (
                <a key={item.id} className="browse-card-link" href={listingHref(item.id)}>
                  <article className="browse-card">
                    <div className="browse-card-image-wrap">
                      {item.image ? <img className="browse-card-image" src={item.image} alt={item.title} loading="lazy" /> : <div className="browse-card-placeholder">Chưa có hình ảnh</div>}
                    </div>
                    <div className="browse-card-content">
                      <span className="browse-card-category">{item.category}</span>
                      <h2>{item.title}</h2>
                      <strong className="browse-card-price">{formatMoney(item.price)}</strong>
                      <div className="browse-card-meta"><span><PinIcon />{item.location.replace(', Đà Nẵng', '')}</span><i aria-hidden="true">|</i><span><ClockIcon />{formatDate(item.createdAt)}</span></div>
                    </div>
                  </article>
                </a>
              ))}
            </div>}

            {!loading && data && data.totalPages > 1 && <nav className="browse-pagination" aria-label="Phân trang">
              <button className="page-button" type="button" aria-label="Trang trước" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>‹</button>
              {pageStart > 1 && <><button className="page-button" type="button" onClick={() => setPage(1)}>1</button>{pageStart > 2 && <span className="page-ellipsis">…</span>}</>}
              {pageNumbers.map((number) => <button key={number} className={`page-button ${number === page ? 'current' : ''}`} type="button" aria-current={number === page ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button>)}
              {data.totalPages - (pageNumbers[pageNumbers.length - 1] ?? 0) > 1 && <span className="page-ellipsis">…</span>}
              {pageNumbers[pageNumbers.length - 1] !== data.totalPages && <button className="page-button" type="button" onClick={() => setPage(data.totalPages)}>{data.totalPages}</button>}
              <button className="page-button" type="button" aria-label="Trang tiếp theo" disabled={page >= data.totalPages} onClick={() => setPage((current) => current + 1)}>›</button>
            </nav>}
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
