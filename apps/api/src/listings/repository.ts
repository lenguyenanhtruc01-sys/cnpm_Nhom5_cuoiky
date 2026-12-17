// TẠM THỜI: dữ liệu trong bộ nhớ. Thay bằng truy vấn PostgreSQL khi có schema,
// giữ nguyên interface ListingRepository để routes không phải sửa.
export type Status = 'pending' | 'approved' | 'rejected' | 'hidden' | 'deleted'

export interface Listing {
  id: string
  ownerId: string
  status: Status
  title: string
  price: number
  description: string
  category: string
  location: string
  createdAt: string
  images: string[]
  seller: { name: string; phone: string | null } // phone = null: không công khai
}

export interface ListingRepository {
  findById(id: string): Promise<Listing | undefined>
  findSimilar(listing: Listing, limit: number): Promise<Listing[]>
  isFavorite(userId: string, listingId: string): Promise<boolean>
  setFavorite(userId: string, listingId: string, value: boolean): Promise<void>
}

export function memoryRepository(listings: Listing[]): ListingRepository {
  const favorites = new Set<string>()
  const key = (u: string, l: string) => JSON.stringify([u, l])
  return {
    async findById(id) {
      return listings.find((item) => item.id === id)
    },
    async findSimilar(listing, limit) {
      return listings
        .filter((i) => i.id !== listing.id && i.category === listing.category && i.status === 'approved')
        .slice(0, limit)
    },
    async isFavorite(userId, listingId) {
      return favorites.has(key(userId, listingId))
    },
    async setFavorite(userId, listingId, value) {
      if (value) favorites.add(key(userId, listingId))
      else favorites.delete(key(userId, listingId))
    },
  }
}

const sample = (label: string, color: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="${color}"/><text x="200" y="160" font-size="32" text-anchor="middle">${label}</text></svg>`)}`

const base = {
  ownerId: 'u1', status: 'approved' as Status, category: 'Xe cộ', location: 'Ngũ Hành Sơn',
  createdAt: '2026-12-01T08:00:00Z', images: [] as string[],
  seller: { name: 'Người bán mẫu', phone: null },
}

export const demoListings: Listing[] = [
  { ...base, id: '1', title: 'Xe đạp cũ (tin mẫu)', price: 900000, description: 'Dữ liệu minh họa.' },
  { ...base, id: '2', title: 'Xe máy cũ (tin mẫu)',
    images: [sample('Ảnh mẫu 1', '#d7ed9f'), sample('Ảnh mẫu 2', '#bcd9f0')],
    seller: { name: 'Người bán mẫu', phone: '0000000000' }, price: 7500000, description: 'Dữ liệu minh họa.' },
  { ...base, id: '3', status: 'pending', title: 'Tin chờ duyệt (mẫu)', price: 1, description: 'Dữ liệu minh họa.' },
]
