import { useEffect, useState, type FormEvent } from 'react'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { requestApi } from '../../services/api'
import {
  clearAuthToken,
  getAuthToken,
  getCurrentUser,
  login,
  type User,
} from '../../services/auth'
import './admin.css'

interface AdminListing {
  id: string
  status: 'pending' | 'approved' | 'rejected' | 'hidden'
  rejectionReason: string | null
  title: string
  price: number
  category: string
  location: string
  createdAt: string
  ownerId: string
  seller: { name: string; phone: string | null }
}

interface AdminReport {
  id: string
  listingId: string
  reporterId: string | null
  reason: string
  status: 'cho_xu_ly' | 'da_xu_ly' | 'bo_qua'
  adminNote?: string
  createdAt: string
}

const STATUS_LABELS: Record<AdminListing['status'], string> = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
  hidden: 'Đã ẩn',
}

const REPORT_LABELS: Record<AdminReport['status'], string> = {
  cho_xu_ly: 'Chờ xử lý',
  da_xu_ly: 'Đã xử lý',
  bo_qua: 'Bỏ qua',
}

export function AdminPage() {
  const [user, setUser] = useState<User | null>(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [tab, setTab] = useState<'listings' | 'reports'>('listings')
  const [statusFilter, setStatusFilter] = useState<string>('pending')
  const [listings, setListings] = useState<AdminListing[]>([])
  const [reports, setReports] = useState<AdminReport[]>([])
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function loadUser() {
    const token = getAuthToken()
    if (!token) {
      setUser(null)
      setCheckingAuth(false)
      return
    }
    try {
      const me = await getCurrentUser()
      setUser(me)
    } catch {
      setUser(null)
    } finally {
      setCheckingAuth(false)
    }
  }

  async function loadAdminData(currentFilter: string) {
    const token = getAuthToken()
    if (!token) return
    setError('')
    try {
      const query = currentFilter ? `?status=${encodeURIComponent(currentFilter)}` : ''
      const [listingsRes, reportsRes] = await Promise.all([
        requestApi<{ items: AdminListing[] }>(`/api/admin/listings${query}`, {
          token,
        }),
        requestApi<{ items: AdminReport[] }>('/api/admin/reports', { token }),
      ])
      setListings(listingsRes.items)
      setReports(reportsRes.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được dữ liệu quản trị.')
    }
  }

  useEffect(() => {
    void loadUser()
  }, [])

  useEffect(() => {
    if (user?.vaiTro === 'quan_tri_vien') {
      void loadAdminData(statusFilter)
    }
  }, [user, statusFilter])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function handleAdminLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      const loggedIn = await login({ email, matKhau: password })
      setUser(loggedIn)
      if (loggedIn.vaiTro !== 'quan_tri_vien') {
        setError('Tài khoản này không có quyền quản trị viên.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.')
    }
  }

  async function handleModerate(
    id: string,
    status: 'approved' | 'rejected' | 'hidden',
    reason?: string,
  ) {
    const token = getAuthToken()
    if (!token) return
    setError('')
    setNotice('')
    try {
      await requestApi(`/api/admin/listings/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        token,
        body: reason ? { status, reason } : { status },
      })
      setRejectingId(null)
      setRejectReason('')
      setNotice(`Đã cập nhật trạng thái tin #${id} thành "${STATUS_LABELS[status]}".`)
      await loadAdminData(statusFilter)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không cập nhật được trạng thái.')
    }
  }

  async function handleReportAction(id: string, status: 'da_xu_ly' | 'bo_qua') {
    const token = getAuthToken()
    if (!token) return
    setError('')
    setNotice('')
    try {
      await requestApi(`/api/admin/reports/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        token,
        body: { status },
      })
      setNotice('Đã cập nhật trạng thái báo cáo.')
      await loadAdminData(statusFilter)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không cập nhật được báo cáo.')
    }
  }

  return (
    <div className="ct-home-wrapper">
      <SiteHeader active="admin" />

      <main className="page-shell admin-page">
        <div className="admin-header">
          <div>
            <p className="admin-kicker">Quản trị hệ thống</p>
            <h1>Kiểm duyệt tin đăng &amp; Báo cáo</h1>
          </div>
          {user && (
            <div className="admin-actions">
              <span className="admin-meta">
                {user.hoTen} ({user.vaiTro})
              </span>
              <button
                type="button"
                className="button button-quiet button-small"
                onClick={() => {
                  clearAuthToken()
                  setUser(null)
                }}
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>

        {notice && (
          <div className="admin-toast" role="status" aria-live="polite">
            <span className="admin-toast-dot" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="notification notification-error" role="alert">
            {error}
          </div>
        )}

        {checkingAuth ? (
          <p className="admin-meta">Đang kiểm tra quyền quản trị...</p>
        ) : !user || user.vaiTro !== 'quan_tri_vien' ? (
          <section className="admin-auth-card">
            <h2>Đăng nhập Quản trị viên</h2>
            <p className="admin-meta">
              Chỉ tài khoản có vai trò <code>quan_tri_vien</code> mới được phép
              duyệt, từ chối, ẩn tin hoặc xử lý báo cáo.
            </p>
            <form className="admin-auth-form" onSubmit={handleAdminLogin}>
              <label>
                Tài khoản quản trị
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>
              <label>
                Mật khẩu
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu quản trị"
                  required
                />
              </label>
              <button className="button button-primary" type="submit">
                Đăng nhập quản trị
              </button>
            </form>
          </section>
        ) : (
          <>
            <div className="admin-tabs">
              <button
                type="button"
                className={`admin-tab ${tab === 'listings' ? 'active' : ''}`}
                onClick={() => setTab('listings')}
              >
                Kiểm duyệt tin ({listings.length})
              </button>
              <button
                type="button"
                className={`admin-tab ${tab === 'reports' ? 'active' : ''}`}
                onClick={() => setTab('reports')}
              >
                Báo cáo vi phạm ({reports.length})
              </button>
            </div>

            {tab === 'listings' ? (
              <>
                <div className="admin-filters">
                  {[
                    { value: 'pending', label: 'Chờ duyệt' },
                    { value: 'approved', label: 'Đã duyệt' },
                    { value: 'rejected', label: 'Từ chối' },
                    { value: 'hidden', label: 'Đã ẩn' },
                    { value: '', label: 'Tất cả' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      className={`admin-filter-btn ${statusFilter === item.value ? 'active' : ''}`}
                      onClick={() => setStatusFilter(item.value)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {listings.length === 0 ? (
                  <p className="admin-meta">
                    Không có tin đăng nào ở trạng thái đã chọn.
                  </p>
                ) : (
                  <div className="admin-list">
                    {listings.map((item) => (
                      <article className="admin-card" key={item.id}>
                        <div className="admin-card-main">
                          <span className={`admin-badge ${item.status}`}>
                            {STATUS_LABELS[item.status]}
                          </span>
                          <h3 className="admin-card-title">{item.title}</h3>
                          <p className="admin-meta">
                            {item.price.toLocaleString('vi-VN')} đ ·{' '}
                            {item.category} · {item.location} · Người bán:{' '}
                            {item.seller.name}
                          </p>
                          {item.rejectionReason && (
                            <p className="admin-meta">
                              Lý do từ chối: {item.rejectionReason}
                            </p>
                          )}

                          {rejectingId === item.id && (
                            <div className="admin-reject-box">
                              <input
                                type="text"
                                value={rejectReason}
                                onChange={(e) =>
                                  setRejectReason(e.target.value)
                                }
                                placeholder="Nhập lý do từ chối (tối thiểu 5 ký tự)"
                              />
                              <button
                                type="button"
                                className="button button-primary button-small"
                                onClick={() =>
                                  void handleModerate(
                                    item.id,
                                    'rejected',
                                    rejectReason,
                                  )
                                }
                              >
                                Xác nhận từ chối
                              </button>
                              <button
                                type="button"
                                className="button button-quiet button-small"
                                onClick={() => {
                                  setRejectingId(null)
                                  setRejectReason('')
                                }}
                              >
                                Hủy
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="admin-actions">
                          <a
                            className="button button-outline button-small"
                            href={`#listing/${item.id}`}
                          >
                            Xem tin
                          </a>
                          {item.status !== 'approved' && (
                            <button
                              type="button"
                              className="button button-primary button-small"
                              onClick={() =>
                                void handleModerate(item.id, 'approved')
                              }
                            >
                              Duyệt
                            </button>
                          )}
                          {item.status !== 'rejected' && (
                            <button
                              type="button"
                              className="button button-outline button-small"
                              onClick={() => {
                                setRejectingId(item.id)
                                setRejectReason('')
                              }}
                            >
                              Từ chối
                            </button>
                          )}
                          {item.status !== 'hidden' && (
                            <button
                              type="button"
                              className="button button-quiet button-small"
                              onClick={() =>
                                void handleModerate(item.id, 'hidden')
                              }
                            >
                              Ẩn tin
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            ) : reports.length === 0 ? (
              <p className="admin-meta">Chưa có báo cáo vi phạm nào.</p>
            ) : (
              <div className="admin-list">
                {reports.map((rep) => (
                  <article className="admin-card" key={rep.id}>
                    <div className="admin-card-main">
                      <span className="admin-badge pending">
                        {REPORT_LABELS[rep.status]}
                      </span>
                      <h3 className="admin-card-title">
                        Báo cáo tin #{rep.listingId}
                      </h3>
                      <p className="admin-meta">Lý do: {rep.reason}</p>
                    </div>
                    <div className="admin-actions">
                      <a
                        className="button button-outline button-small"
                        href={`#listing/${rep.listingId}`}
                      >
                        Xem tin
                      </a>
                      {rep.status === 'cho_xu_ly' && (
                        <>
                          <button
                            type="button"
                            className="button button-primary button-small"
                            onClick={() =>
                              void handleReportAction(rep.id, 'da_xu_ly')
                            }
                          >
                            Đã xử lý
                          </button>
                          <button
                            type="button"
                            className="button button-quiet button-small"
                            onClick={() =>
                              void handleReportAction(rep.id, 'bo_qua')
                            }
                          >
                            Bỏ qua
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <div className="ct-footer-wrap">
        <SiteFooter />
      </div>
    </div>
  )
}
