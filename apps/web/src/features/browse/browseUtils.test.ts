import { describe, it, expect } from 'vitest'
import { formatMoney, formatDate, validatePriceRange, buildQueryParams, computePagination, type AppliedFilters } from './browseUtils'

describe('formatMoney', () => {
  it('định dạng số tiền theo kiểu Việt Nam', () => {
    expect(formatMoney(1000000)).toBe('1.000.000đ')
  })

  it('định dạng số 0', () => {
    expect(formatMoney(0)).toBe('0đ')
  })
})

describe('formatDate', () => {
  const now = new Date('2026-12-20T12:00:00Z').getTime()

  it('trả về "Mới đăng" khi ngày không hợp lệ', () => {
    expect(formatDate('không-phải-ngày', now)).toBe('Mới đăng')
  })

  it('trả về "Vừa đăng" khi dưới 1 giờ', () => {
    const thirtyMinAgo = new Date(now - 30 * 60 * 1000).toISOString()
    expect(formatDate(thirtyMinAgo, now)).toBe('Vừa đăng')
  })

  it('trả về số giờ khi dưới 24 giờ', () => {
    const fiveHoursAgo = new Date(now - 5 * 3_600_000).toISOString()
    expect(formatDate(fiveHoursAgo, now)).toBe('5 giờ trước')
  })

  it('trả về số ngày khi từ 24 giờ trở lên', () => {
    const threeDaysAgo = new Date(now - 3 * 24 * 3_600_000).toISOString()
    expect(formatDate(threeDaysAgo, now)).toBe('3 ngày trước')
  })
})

describe('validatePriceRange', () => {
  it('trả về null khi cả hai đều trống', () => {
    expect(validatePriceRange('', '')).toBeNull()
  })

  it('trả về null khi khoảng giá hợp lệ', () => {
    expect(validatePriceRange('100000', '500000')).toBeNull()
  })

  it('báo lỗi khi giá tối thiểu âm', () => {
    expect(validatePriceRange('-1', '')).toBe('Giá tối thiểu phải là số không âm.')
  })

  it('báo lỗi khi giá tối đa âm', () => {
    expect(validatePriceRange('', '-5')).toBe('Giá tối đa phải là số không âm.')
  })

  it('báo lỗi khi min > max', () => {
    expect(validatePriceRange('500', '100')).toBe('Giá từ không được lớn hơn giá đến.')
  })

  it('báo lỗi khi giá không phải số', () => {
    expect(validatePriceRange('abc', '')).toBe('Giá tối thiểu phải là số không âm.')
  })
})


describe('buildQueryParams', () => {
  const emptyFilters: AppliedFilters = {
    keyword: '',
    category: '',
    subcategory: '',
    location: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
  }

  it('chỉ có sort, page, pageSize khi bộ lọc trống', () => {
    const result = buildQueryParams(emptyFilters, 1)
    expect(result).toBe('sort=newest&page=1&pageSize=12')
  })

  it('truyền keyword và bỏ khoảng trắng thừa', () => {
    const result = buildQueryParams({ ...emptyFilters, keyword: '  xe máy  ' }, 1)
    expect(result).toContain('keyword=xe+m%C3%A1y')
  })

  it('bỏ qua keyword chỉ có khoảng trắng', () => {
    const result = buildQueryParams({ ...emptyFilters, keyword: '   ' }, 1)
    expect(result).not.toContain('keyword=')
  })

  it('truyền đầy đủ các bộ lọc khi có giá trị', () => {
    const filters: AppliedFilters = {
      keyword: 'laptop',
      category: 'Đồ điện tử',
      subcategory: 'Laptop',
      location: 'Hải Châu',
      minPrice: '1000000',
      maxPrice: '5000000',
      sort: 'price_asc',
    }
    const result = buildQueryParams(filters, 2, 20)
    expect(result).toContain('keyword=laptop')
    expect(result).toContain('category=%C4%90%E1%BB%93+%C4%91i%E1%BB%87n+t%E1%BB%AD')
    expect(result).toContain('subcategory=Laptop')
    expect(result).toContain('location=H%E1%BA%A3i+Ch%C3%A2u')
    expect(result).toContain('minPrice=1000000')
    expect(result).toContain('maxPrice=5000000')
    expect(result).toContain('sort=price_asc')
    expect(result).toContain('page=2')
    expect(result).toContain('pageSize=20')
  })

  it('dùng pageSize mặc định 12 khi không truyền', () => {
    const result = buildQueryParams(emptyFilters, 3)
    expect(result).toContain('pageSize=12')
    expect(result).toContain('page=3')
  })
})
describe('computePagination', () => {
  it('ít trang (totalPages=3): hiển thị đủ 3 trang', () => {
    const { pageStart, pageNumbers } = computePagination(1, 3)
    expect(pageStart).toBe(1)
    expect(pageNumbers).toEqual([1, 2, 3])
  })

  it('nhiều trang, đang ở trang đầu (page=1, totalPages=10)', () => {
    const { pageStart, pageNumbers } = computePagination(1, 10)
    expect(pageStart).toBe(1)
    expect(pageNumbers).toEqual([1, 2, 3, 4, 5])
  })

  it('nhiều trang, đang ở giữa (page=5, totalPages=10): giữ trang hiện tại ở giữa', () => {
    const { pageStart, pageNumbers } = computePagination(5, 10)
    expect(pageStart).toBe(3)
    expect(pageNumbers).toEqual([3, 4, 5, 6, 7])
  })

  it('nhiều trang, đang ở trang cuối (page=10, totalPages=10)', () => {
    const { pageStart, pageNumbers } = computePagination(10, 10)
    expect(pageStart).toBe(6)
    expect(pageNumbers).toEqual([6, 7, 8, 9, 10])
  })

  it('pageStart không bao giờ nhỏ hơn 1', () => {
    const { pageStart } = computePagination(2, 10)
    expect(pageStart).toBeGreaterThanOrEqual(1)
  })

  it('tổng số trang = 1 (chỉ 1 trang): trả về [1]', () => {
    const { pageStart, pageNumbers } = computePagination(1, 1)
    expect(pageStart).toBe(1)
    expect(pageNumbers).toEqual([1])
  })

  it('pageNumbers luôn có đúng 5 phần tử khi totalPages >= 5', () => {
    const { pageNumbers } = computePagination(3, 20)
    expect(pageNumbers).toHaveLength(5)
  })
})