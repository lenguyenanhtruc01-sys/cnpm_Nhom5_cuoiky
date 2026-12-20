// Các hàm logic thuần của module Browse (phần Uyên phụ trách)
// Tách ra file riêng để dễ viết Unit Test.

export function formatMoney(value: number): string {
  return `${value.toLocaleString('vi-VN')}đ`
}

/**
 * Format thời gian đăng.
 * @param value Chuỗi ISO date
 * @param now Thời điểm hiện tại (ms) — truyền vào để test deterministic
 */
export function formatDate(value: string, now: number = Date.now()): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Mới đăng'
  const diff = Math.max(0, now - date.getTime())
  const hours = Math.floor(diff / 3_600_000)
  if (hours < 1) return 'Vừa đăng'
  if (hours < 24) return `${hours} giờ trước`
  return `${Math.floor(hours / 24)} ngày trước`
}

/**
 * Kiểm tra khoảng giá có hợp lệ không.
 * Trả về thông báo lỗi nếu không hợp lệ, hoặc null nếu hợp lệ.
 */
export function validatePriceRange(minPrice: string, maxPrice: string): string | null {
  if (minPrice && (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) {
    return 'Giá tối thiểu phải là số không âm.'
  }
  if (maxPrice && (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)) {
    return 'Giá tối đa phải là số không âm.'
  }
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    return 'Giá từ không được lớn hơn giá đến.'
  }
  return null
}
export interface AppliedFilters {
  keyword: string
  category: string
  subcategory: string
  location: string
  minPrice: string
  maxPrice: string
  sort: 'newest' | 'oldest' | 'price_asc' | 'price_desc'
}

/**
 * Xây chuỗi query params cho API /api/listings từ bộ lọc đã áp dụng.
 * Bỏ qua các trường rỗng để URL gọn và đúng semantics của API.
 */
export function buildQueryParams(
  applied: AppliedFilters,
  page: number,
  pageSize: number = 12,
): string {
  const params = new URLSearchParams()
  if (applied.keyword.trim()) params.set('keyword', applied.keyword.trim())
  if (applied.category) params.set('category', applied.category)
  if (applied.subcategory) params.set('subcategory', applied.subcategory)
  if (applied.location) params.set('location', applied.location)
  if (applied.minPrice) params.set('minPrice', applied.minPrice)
  if (applied.maxPrice) params.set('maxPrice', applied.maxPrice)
  params.set('sort', applied.sort)
  params.set('page', String(page))
  params.set('pageSize', String(pageSize))
  return params.toString()
}
/**
 * Tính dãy số trang hiển thị cho thanh phân trang.
 * - Hiển thị tối đa 5 nút, ưu tiên giữ trang hiện tại ở giữa.
 * - pageStart luôn >= 1.
 *
 * Ví dụ totalPages=10, page=5 → pageStart=3, pageNumbers=[3,4,5,6,7]
 * Ví dụ totalPages=3,  page=1 → pageStart=1, pageNumbers=[1,2,3]
 */
export function computePagination(page: number, totalPages: number): {
  pageStart: number
  pageNumbers: number[]
} {
  const pageStart = Math.max(1, Math.min(page - 2, totalPages - 4))
  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => pageStart + index,
  )
  return { pageStart, pageNumbers }
}