import { pool } from '../db.ts'
import type {
  ListingQuery,
  ListingRecord,
  ListingStatus,
  ReportRecord,
} from './store.ts'

const DB_TO_API_STATUS: Record<string, ListingStatus> = {
  cho_duyet: 'pending',
  da_duyet: 'approved',
  tu_choi: 'rejected',
  da_an: 'hidden',
  da_xoa: 'deleted',
}

const API_TO_DB_STATUS: Record<ListingStatus, string> = {
  pending: 'cho_duyet',
  approved: 'da_duyet',
  rejected: 'tu_choi',
  hidden: 'da_an',
  deleted: 'da_xoa',
}

interface DbListingRow {
  ma_tin_dang: number
  owner_code: string
  trang_thai: string
  ly_do_tu_choi: string | null
  tieu_de: string
  gia: string | number
  mo_ta: string
  ten_danh_muc: string
  khu_vuc: string
  ngay_tao: Date | string
  cong_khai_sdt: boolean
  ho_ten: string
  so_dien_thoai: string | null
  images: string[] | null
}

function mapRow(row: DbListingRow): ListingRecord {
  const status = DB_TO_API_STATUS[row.trang_thai] ?? 'pending'
  const createdAt =
    row.ngay_tao instanceof Date
      ? row.ngay_tao.toISOString()
      : String(row.ngay_tao)
  return {
    id: String(row.ma_tin_dang),
    status,
    rejectionReason: row.ly_do_tu_choi ?? undefined,
    title: row.tieu_de,
    price: Number(row.gia),
    description: row.mo_ta,
    category: row.ten_danh_muc,
    location: row.khu_vuc,
    createdAt,
    images: Array.isArray(row.images) ? row.images : [],
    seller: {
      name: row.ho_ten,
      phone: row.cong_khai_sdt ? row.so_dien_thoai : null,
    },
    ownerId: row.owner_code,
  }
}

const BASE_SELECT = `
  SELECT
    t.ma_tin_dang,
    COALESCE(u.ma_nguoi_dung_code, 'u' || u.ma_nguoi_dung::text) AS owner_code,
    t.trang_thai,
    t.ly_do_tu_choi,
    t.tieu_de,
    t.gia,
    t.mo_ta,
    c.ten_danh_muc,
    t.khu_vuc,
    t.ngay_tao,
    t.cong_khai_sdt,
    u.ho_ten,
    u.so_dien_thoai,
    COALESCE(
      (
        SELECT array_agg(h.duong_dan_anh ORDER BY h.thu_tu ASC, h.ma_hinh_anh ASC)
        FROM hinh_anh_tin_dang h
        WHERE h.ma_tin_dang = t.ma_tin_dang
      ),
      ARRAY[]::text[]
    ) AS images
  FROM tin_dang t
  JOIN nguoi_dung u ON u.ma_nguoi_dung = t.ma_nguoi_dang
  JOIN danh_muc c ON c.ma_danh_muc = t.ma_danh_muc
`

async function resolveUserPk(userCode: string): Promise<number | null> {
  const result = await pool.query<{ ma_nguoi_dung: number }>(
    `SELECT ma_nguoi_dung
     FROM nguoi_dung
     WHERE ma_nguoi_dung_code = $1
        OR ($1 ~ '^u[0-9]+$' AND ma_nguoi_dung = SUBSTRING($1 FROM 2)::int)
        OR ($1 ~ '^[0-9]+$' AND ma_nguoi_dung = $1::int)
     LIMIT 1`,
    [userCode],
  )
  return result.rows[0]?.ma_nguoi_dung ?? null
}

async function resolveCategoryPk(categoryName: string): Promise<number | null> {
  const exact = await pool.query<{ ma_danh_muc: number }>(
    `SELECT ma_danh_muc FROM danh_muc WHERE LOWER(ten_danh_muc) = LOWER($1) LIMIT 1`,
    [categoryName.trim()],
  )
  if (exact.rows[0]) return exact.rows[0].ma_danh_muc

  const fallback = await pool.query<{ ma_danh_muc: number }>(
    `SELECT ma_danh_muc FROM danh_muc ORDER BY ma_danh_muc ASC LIMIT 1`,
  )
  return fallback.rows[0]?.ma_danh_muc ?? null
}

export async function pgListListings(query: ListingQuery = {}) {
  const conditions: string[] = [`t.trang_thai = 'da_duyet'`]
  const values: unknown[] = []
  let idx = 1

  if (query.keyword?.trim()) {
    conditions.push(
      `(t.tieu_de ILIKE $${idx} OR t.mo_ta ILIKE $${idx} OR t.khu_vuc ILIKE $${idx})`,
    )
    values.push(`%${query.keyword.trim()}%`)
    idx += 1
  }
  if (query.category?.trim()) {
    conditions.push(`LOWER(c.ten_danh_muc) = LOWER($${idx})`)
    values.push(query.category.trim())
    idx += 1
  }
  if (query.subcategory?.trim()) {
    conditions.push(`(t.tieu_de ILIKE $${idx} OR t.mo_ta ILIKE $${idx})`)
    values.push(`%${query.subcategory.trim()}%`)
    idx += 1
  }
  if (query.location?.trim()) {
    conditions.push(`t.khu_vuc ILIKE $${idx}`)
    values.push(`%${query.location.trim()}%`)
    idx += 1
  }
  if (query.minPrice !== undefined) {
    conditions.push(`t.gia >= $${idx}`)
    values.push(query.minPrice)
    idx += 1
  }
  if (query.maxPrice !== undefined) {
    conditions.push(`t.gia <= $${idx}`)
    values.push(query.maxPrice)
    idx += 1
  }

  let orderBy = 't.ngay_tao DESC, t.ma_tin_dang DESC'
  if (query.sort === 'oldest') orderBy = 't.ngay_tao ASC, t.ma_tin_dang ASC'
  if (query.sort === 'price_asc') orderBy = 't.gia ASC, t.ma_tin_dang DESC'
  if (query.sort === 'price_desc') orderBy = 't.gia DESC, t.ma_tin_dang DESC'

  const whereClause = `WHERE ${conditions.join(' AND ')}`
  const countRes = await pool.query<{ total: string }>(
    `SELECT COUNT(*)::text AS total
     FROM tin_dang t
     JOIN danh_muc c ON c.ma_danh_muc = t.ma_danh_muc
     ${whereClause}`,
    values,
  )
  const total = Number(countRes.rows[0]?.total ?? 0)
  const pageSize = Math.max(1, Math.min(50, query.pageSize ?? 12))
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages)
  const offset = (page - 1) * pageSize

  const dataRes = await pool.query<DbListingRow>(
    `${BASE_SELECT}
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${idx} OFFSET $${idx + 1}`,
    [...values, pageSize, offset],
  )

  const items = dataRes.rows.map((row) => {
    const mapped = mapRow(row)
    return {
      id: mapped.id,
      status: mapped.status,
      title: mapped.title,
      price: mapped.price,
      category: mapped.category,
      location: mapped.location,
      createdAt: mapped.createdAt,
      image: mapped.images[0] ?? null,
    }
  })

  return { items, total, page, pageSize, totalPages }
}

export async function pgListMyListings(ownerCode: string) {
  const userPk = await resolveUserPk(ownerCode)
  if (!userPk) return []

  const res = await pool.query<DbListingRow>(
    `${BASE_SELECT}
     WHERE t.ma_nguoi_dang = $1 AND t.trang_thai <> 'da_xoa'
     ORDER BY t.ngay_tao DESC, t.ma_tin_dang DESC`,
    [userPk],
  )

  return res.rows.map((row) => {
    const item = mapRow(row)
    return {
      id: item.id,
      status: item.status,
      rejectionReason: item.rejectionReason ?? null,
      title: item.title,
      price: item.price,
      description: item.description,
      category: item.category,
      location: item.location,
      createdAt: item.createdAt,
      images: item.images,
    }
  })
}

export async function pgFindListing(
  id: string,
): Promise<ListingRecord | undefined> {
  if (!/^\d+$/.test(id)) return undefined
  const res = await pool.query<DbListingRow>(
    `${BASE_SELECT} WHERE t.ma_tin_dang = $1 LIMIT 1`,
    [Number(id)],
  )
  return res.rows[0] ? mapRow(res.rows[0]) : undefined
}

export async function pgCreateListing(input: {
  ownerId: string
  sellerName: string
  sellerPhone: string | null
  title: string
  price: number
  description: string
  category: string
  location: string
  images: string[]
}): Promise<ListingRecord> {
  const userPk = await resolveUserPk(input.ownerId)
  if (!userPk) {
    throw new Error('Không tìm thấy tài khoản người đăng trong PostgreSQL.')
  }
  const categoryPk = await resolveCategoryPk(input.category)
  if (!categoryPk) {
    throw new Error('Không tìm thấy danh mục sản phẩm trong PostgreSQL.')
  }

  const inserted = await pool.query<{ ma_tin_dang: number; ngay_tao: Date }>(
    `INSERT INTO tin_dang (
       ma_nguoi_dang, ma_danh_muc, tieu_de, mo_ta, gia, khu_vuc, cong_khai_sdt, trang_thai
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'cho_duyet')
     RETURNING ma_tin_dang, ngay_tao`,
    [
      userPk,
      categoryPk,
      input.title,
      input.description,
      input.price,
      input.location,
      Boolean(input.sellerPhone),
    ],
  )

  const newId = inserted.rows[0]!.ma_tin_dang
  for (let i = 0; i < input.images.length; i += 1) {
    await pool.query(
      `INSERT INTO hinh_anh_tin_dang (ma_tin_dang, duong_dan_anh, thu_tu)
       VALUES ($1, $2, $3)`,
      [newId, input.images[i], i],
    )
  }

  return (await pgFindListing(String(newId)))!
}

export async function pgUpdateListing(
  id: string,
  patch: {
    title?: string
    price?: number
    description?: string
    category?: string
    location?: string
    images?: string[]
  },
): Promise<ListingRecord | undefined> {
  if (!/^\d+$/.test(id)) return undefined
  const numId = Number(id)

  const existing = await pgFindListing(id)
  if (!existing || existing.status === 'deleted') return undefined

  const categoryPk = patch.category
    ? await resolveCategoryPk(patch.category)
    : null

  await pool.query(
    `UPDATE tin_dang
     SET tieu_de = COALESCE($1, tieu_de),
         gia = COALESCE($2, gia),
         mo_ta = COALESCE($3, mo_ta),
         ma_danh_muc = COALESCE($4, ma_danh_muc),
         khu_vuc = COALESCE($5, khu_vuc),
         trang_thai = 'cho_duyet',
         ly_do_tu_choi = NULL,
         ngay_cap_nhat = NOW()
     WHERE ma_tin_dang = $6`,
    [
      patch.title ?? null,
      patch.price ?? null,
      patch.description ?? null,
      categoryPk,
      patch.location ?? null,
      numId,
    ],
  )

  if (patch.images !== undefined) {
    await pool.query(`DELETE FROM hinh_anh_tin_dang WHERE ma_tin_dang = $1`, [
      numId,
    ])
    for (let i = 0; i < patch.images.length; i += 1) {
      await pool.query(
        `INSERT INTO hinh_anh_tin_dang (ma_tin_dang, duong_dan_anh, thu_tu)
         VALUES ($1, $2, $3)`,
        [numId, patch.images[i], i],
      )
    }
  }

  return pgFindListing(id)
}

export async function pgSoftDeleteListing(id: string): Promise<boolean> {
  if (!/^\d+$/.test(id)) return false
  const res = await pool.query(
    `UPDATE tin_dang
     SET trang_thai = 'da_xoa', ngay_cap_nhat = NOW()
     WHERE ma_tin_dang = $1 AND trang_thai <> 'da_xoa'`,
    [Number(id)],
  )
  return (res.rowCount ?? 0) > 0
}

export async function pgSetFavorite(
  userCode: string,
  listingId: string,
  value: boolean,
): Promise<void> {
  if (!/^\d+$/.test(listingId)) return
  const userPk = await resolveUserPk(userCode)
  if (!userPk) return

  if (value) {
    await pool.query(
      `INSERT INTO tin_yeu_thich (ma_nguoi_dung, ma_tin_dang)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [userPk, Number(listingId)],
    )
  } else {
    await pool.query(
      `DELETE FROM tin_yeu_thich WHERE ma_nguoi_dung = $1 AND ma_tin_dang = $2`,
      [userPk, Number(listingId)],
    )
  }
}

export async function pgToDetail(
  listing: ListingRecord,
  userCode: string | null,
) {
  let isFav = false
  if (userCode && /^\d+$/.test(listing.id)) {
    const userPk = await resolveUserPk(userCode)
    if (userPk) {
      const favRes = await pool.query(
        `SELECT 1 FROM tin_yeu_thich WHERE ma_nguoi_dung = $1 AND ma_tin_dang = $2 LIMIT 1`,
        [userPk, Number(listing.id)],
      )
      isFav = favRes.rows.length > 0
    }
  }

  const simRes = await pool.query<DbListingRow>(
    `${BASE_SELECT}
     WHERE t.ma_tin_dang <> $1
       AND t.trang_thai = 'da_duyet'
       AND LOWER(c.ten_danh_muc) = LOWER($2)
     ORDER BY t.ngay_tao DESC
     LIMIT 4`,
    [Number(listing.id), listing.category],
  )

  const similar = simRes.rows.map((row) => {
    const item = mapRow(row)
    return {
      id: item.id,
      title: item.title,
      price: item.price,
      location: item.location,
      image: item.images[0] ?? null,
    }
  })

  return {
    id: listing.id,
    status: listing.status,
    title: listing.title,
    price: listing.price,
    description: listing.description,
    category: listing.category,
    location: listing.location,
    createdAt: listing.createdAt,
    images: listing.images,
    seller: { name: listing.seller.name, phone: listing.seller.phone },
    isFavorite: isFav,
    similar,
  }
}

export async function pgAddContact(input: {
  listingId: string
  name: string
  phone: string
  message: string
}) {
  const res = await pool.query<{ ma_lien_he: number }>(
    `INSERT INTO lien_he_tin_dang (ma_tin_dang, ten_nguoi_gui, so_dien_thoai, noi_dung)
     VALUES ($1, $2, $3, $4)
     RETURNING ma_lien_he`,
    [Number(input.listingId), input.name, input.phone, input.message],
  )
  return { id: String(res.rows[0]!.ma_lien_he) }
}

export async function pgListMyContacts(ownerCode: string) {
  const userPk = await resolveUserPk(ownerCode)
  if (!userPk) return []

  const res = await pool.query<{
    ma_lien_he: number
    ma_tin_dang: number
    tieu_de: string
    ten_nguoi_gui: string
    so_dien_thoai: string
    noi_dung: string
    ngay_gui: Date | string
  }>(
    `SELECT
       lh.ma_lien_he,
       lh.ma_tin_dang,
       t.tieu_de,
       lh.ten_nguoi_gui,
       lh.so_dien_thoai,
       lh.noi_dung,
       lh.ngay_gui
     FROM lien_he_tin_dang lh
     JOIN tin_dang t ON t.ma_tin_dang = lh.ma_tin_dang
     WHERE t.ma_nguoi_dang = $1
       AND t.trang_thai <> 'da_xoa'
     ORDER BY lh.ngay_gui DESC, lh.ma_lien_he DESC`,
    [userPk],
  )

  return res.rows.map((row) => ({
    id: String(row.ma_lien_he),
    listingId: String(row.ma_tin_dang),
    listingTitle: row.tieu_de,
    buyerName: row.ten_nguoi_gui,
    buyerPhone: row.so_dien_thoai,
    message: row.noi_dung,
    createdAt:
      row.ngay_gui instanceof Date
        ? row.ngay_gui.toISOString()
        : String(row.ngay_gui),
  }))
}

export async function pgListAllListingsForAdmin(statusFilter?: string) {
  const dbStatus = statusFilter
    ? API_TO_DB_STATUS[statusFilter as ListingStatus]
    : undefined

  const res = await pool.query<DbListingRow>(
    dbStatus
      ? `${BASE_SELECT} WHERE t.trang_thai = $1 ORDER BY t.ngay_tao DESC, t.ma_tin_dang DESC`
      : `${BASE_SELECT} WHERE t.trang_thai <> 'da_xoa' ORDER BY t.ngay_tao DESC, t.ma_tin_dang DESC`,
    dbStatus ? [dbStatus] : [],
  )

  return res.rows.map((row) => {
    const item = mapRow(row)
    return {
      id: item.id,
      status: item.status,
      rejectionReason: item.rejectionReason ?? null,
      title: item.title,
      price: item.price,
      category: item.category,
      location: item.location,
      createdAt: item.createdAt,
      ownerId: item.ownerId,
      seller: item.seller,
    }
  })
}

export async function pgModerateListing(
  id: string,
  status: 'approved' | 'rejected' | 'hidden',
  reason?: string,
): Promise<ListingRecord | undefined> {
  if (!/^\d+$/.test(id)) return undefined
  const dbStatus = API_TO_DB_STATUS[status]

  const res = await pool.query(
    `UPDATE tin_dang
     SET trang_thai = $1,
         ly_do_tu_choi = $2,
         ngay_cap_nhat = NOW()
     WHERE ma_tin_dang = $3 AND trang_thai <> 'da_xoa'`,
    [dbStatus, status === 'rejected' ? reason ?? null : null, Number(id)],
  )
  if ((res.rowCount ?? 0) === 0) return undefined
  return pgFindListing(id)
}

export async function pgAddReport(input: {
  listingId: string
  reporterId: string | null
  reason: string
}): Promise<ReportRecord> {
  const reporterPk = input.reporterId
    ? await resolveUserPk(input.reporterId)
    : null
  const res = await pool.query<{ ma_bao_cao: number; ngay_tao: Date }>(
    `INSERT INTO bao_cao_tin_dang (ma_tin_dang, ma_nguoi_bao_cao, ly_do)
     VALUES ($1, $2, $3)
     RETURNING ma_bao_cao, ngay_tao`,
    [Number(input.listingId), reporterPk, input.reason],
  )
  return {
    id: String(res.rows[0]!.ma_bao_cao),
    listingId: input.listingId,
    reporterId: input.reporterId,
    reason: input.reason,
    status: 'cho_xu_ly',
    createdAt: res.rows[0]!.ngay_tao.toISOString(),
  }
}

export async function pgListReports(): Promise<ReportRecord[]> {
  const res = await pool.query<{
    ma_bao_cao: number
    ma_tin_dang: number
    reporter_code: string | null
    ly_do: string
    trang_thai: 'cho_xu_ly' | 'da_xu_ly' | 'bo_qua'
    ghi_chu_quan_tri: string | null
    ngay_tao: Date
  }>(
    `SELECT
       b.ma_bao_cao,
       b.ma_tin_dang,
       COALESCE(u.ma_nguoi_dung_code, CASE WHEN u.ma_nguoi_dung IS NOT NULL THEN 'u' || u.ma_nguoi_dung::text ELSE NULL END) AS reporter_code,
       b.ly_do,
       b.trang_thai,
       b.ghi_chu_quan_tri,
       b.ngay_tao
     FROM bao_cao_tin_dang b
     LEFT JOIN nguoi_dung u ON u.ma_nguoi_dung = b.ma_nguoi_bao_cao
     ORDER BY b.ngay_tao DESC`,
  )
  return res.rows.map((row) => ({
    id: String(row.ma_bao_cao),
    listingId: String(row.ma_tin_dang),
    reporterId: row.reporter_code,
    reason: row.ly_do,
    status: row.trang_thai,
    adminNote: row.ghi_chu_quan_tri ?? undefined,
    createdAt: row.ngay_tao.toISOString(),
  }))
}

export async function pgResolveReport(
  id: string,
  status: 'da_xu_ly' | 'bo_qua',
  adminNote?: string,
): Promise<ReportRecord | undefined> {
  if (!/^\d+$/.test(id)) return undefined
  const res = await pool.query(
    `UPDATE bao_cao_tin_dang
     SET trang_thai = $1, ghi_chu_quan_tri = COALESCE($2, ghi_chu_quan_tri), ngay_xu_ly = NOW()
     WHERE ma_bao_cao = $3
     RETURNING ma_bao_cao`,
    [status, adminNote ?? null, Number(id)],
  )
  if ((res.rowCount ?? 0) === 0) return undefined
  const all = await pgListReports()
  return all.find((r) => r.id === id)
}
