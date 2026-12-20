
import { hashPassword } from './crypto.ts'
import { pool } from '../db.ts'

export type VaiTro = 'nguoi_dung' | 'quan_tri_vien'
export type TrangThaiTaiKhoan = 'hoat_dong' | 'bi_khoa'

export interface NguoiDung {
  maNguoiDung: string
  hoTen: string
  email: string
  soDienThoai: string | null
  matKhauBam: string
  vaiTro: VaiTro
  trangThai: TrangThaiTaiKhoan
  ngayTao: string
}

export interface NguoiDungCongKhai {
  maNguoiDung: string
  hoTen: string
  email: string
  soDienThoai: string | null
  vaiTro: VaiTro
  trangThai: TrangThaiTaiKhoan
  ngayTao: string
}

type UserRow = {
  ma_nguoi_dung: number
  ma_nguoi_dung_code: string | null
  ho_ten: string
  email: string
  so_dien_thoai: string | null
  mat_khau_bam: string
  vai_tro: VaiTro
  trang_thai: TrangThaiTaiKhoan
  ngay_tao: Date | string
}

// Chuyển bản ghi PostgreSQL thành đối tượng người dùng của API.
function mapUser(row: UserRow): NguoiDung {
  return {
    maNguoiDung:
      row.ma_nguoi_dung_code ?? `u${row.ma_nguoi_dung}`,
    hoTen: row.ho_ten,
    email: row.email,
    soDienThoai: row.so_dien_thoai,
    matKhauBam: row.mat_khau_bam,
    vaiTro: row.vai_tro,
    trangThai: row.trang_thai,
    ngayTao: new Date(row.ngay_tao).toISOString(),
  }
}

// Dùng bộ nhớ chỉ cho test hoặc khi thiếu cấu hình PostgreSQL.
const useMemoryStore =
  process.env.NODE_ENV === 'test' ||
  !process.env.PGDATABASE ||
  !process.env.PGPASSWORD

const seedUsers: NguoiDung[] = [
  {
    maNguoiDung: 'admin1',
    hoTen: 'Quản trị viên DaNang Market',
    email: 'cnpm.admin',
    soDienThoai: '0905000000',
    matKhauBam: hashPassword('Admin123!'),
    vaiTro: 'quan_tri_vien',
    trangThai: 'hoat_dong',
    ngayTao: '2026-01-01T00:00:00Z',
  },
  {
    maNguoiDung: 'u1',
    hoTen: 'Nguyễn Văn A',
    email: 'vana@danangmarket.local',
    soDienThoai: '0905111222',
    matKhauBam: hashPassword('12345678'),
    vaiTro: 'nguoi_dung',
    trangThai: 'hoat_dong',
    ngayTao: '2026-01-02T00:00:00Z',
  },
  {
    maNguoiDung: 'u2',
    hoTen: 'Trần Thị B',
    email: 'thib@danangmarket.local',
    soDienThoai: '0905333444',
    matKhauBam: hashPassword('12345678'),
    vaiTro: 'nguoi_dung',
    trangThai: 'hoat_dong',
    ngayTao: '2026-01-03T00:00:00Z',
  },
  {
    maNguoiDung: 'u3',
    hoTen: 'Lê Văn C',
    email: 'vanc@danangmarket.local',
    soDienThoai: null,
    matKhauBam: hashPassword('12345678'),
    vaiTro: 'nguoi_dung',
    trangThai: 'hoat_dong',
    ngayTao: '2026-01-04T00:00:00Z',
  },
]

const memoryUsers = [...seedUsers]
let nextUserSeq = 4

// Tìm người dùng theo mã.
export async function findUserById(
  id: string,
): Promise<NguoiDung | undefined> {
  if (useMemoryStore) {
    return memoryUsers.find((user) => user.maNguoiDung === id)
  }

  const result = await pool.query<UserRow>(
    `SELECT ma_nguoi_dung, ma_nguoi_dung_code, ho_ten, email,
            so_dien_thoai, mat_khau_bam, vai_tro, trang_thai, ngay_tao
     FROM nguoi_dung
     WHERE ma_nguoi_dung_code = $1
        OR (
          ma_nguoi_dung_code IS NULL
          AND 'u' || ma_nguoi_dung::text = $1
        )
     LIMIT 1`,
    [id],
  )

  const row = result.rows[0]
  return row ? mapUser(row) : undefined
}

// Tìm người dùng theo email.
export async function findUserByEmail(
  email: string,
): Promise<NguoiDung | undefined> {
  const normalizedEmail = email.trim().toLowerCase()

  if (useMemoryStore) {
    return memoryUsers.find(
      (user) => user.email.toLowerCase() === normalizedEmail,
    )
  }

  const result = await pool.query<UserRow>(
    `SELECT ma_nguoi_dung, ma_nguoi_dung_code, ho_ten, email,
            so_dien_thoai, mat_khau_bam, vai_tro, trang_thai, ngay_tao
     FROM nguoi_dung
     WHERE LOWER(email) = $1
     LIMIT 1`,
    [normalizedEmail],
  )

  const row = result.rows[0]
  return row ? mapUser(row) : undefined
}

// Tạo tài khoản mới.
export async function createUser(input: {
  hoTen: string
  email: string
  soDienThoai: string | null
  matKhauBam: string
}): Promise<NguoiDung> {
  const normalizedEmail = input.email.trim().toLowerCase()

  // Khi kiểm thử, không ghi dữ liệu vào PostgreSQL.
  if (useMemoryStore) {
    const user: NguoiDung = {
      maNguoiDung: `u${nextUserSeq++}`,
      hoTen: input.hoTen,
      email: normalizedEmail,
      soDienThoai: input.soDienThoai,
      matKhauBam: input.matKhauBam,
      vaiTro: 'nguoi_dung',
      trangThai: 'hoat_dong',
      ngayTao: new Date().toISOString(),
    }

    memoryUsers.push(user)
    return user
  }

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const inserted = await client.query<{ ma_nguoi_dung: number }>(
      `INSERT INTO nguoi_dung
         (ho_ten, email, so_dien_thoai, mat_khau_bam)
       VALUES ($1, $2, $3, $4)
       RETURNING ma_nguoi_dung`,
      [
        input.hoTen,
        normalizedEmail,
        input.soDienThoai,
        input.matKhauBam,
      ],
    )

    const insertedUser = inserted.rows[0]

    if (!insertedUser) {
      throw new Error('Không thể tạo tài khoản trong cơ sở dữ liệu.')
    }

    const id = insertedUser.ma_nguoi_dung
    const code = `u${id}`

    const updated = await client.query<UserRow>(
      `UPDATE nguoi_dung
       SET ma_nguoi_dung_code = $1,
           ngay_cap_nhat = NOW()
       WHERE ma_nguoi_dung = $2
       RETURNING ma_nguoi_dung, ma_nguoi_dung_code, ho_ten, email,
                 so_dien_thoai, mat_khau_bam, vai_tro, trang_thai, ngay_tao`,
      [code, id],
    )

    const updatedUser = updated.rows[0]

    if (!updatedUser) {
      throw new Error('Không thể cập nhật mã tài khoản vừa tạo.')
    }

    await client.query('COMMIT')
    return mapUser(updatedUser)
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

// Cập nhật thông tin cá nhân.
export async function updateUser(
  id: string,
  patch: {
    hoTen?: string
    soDienThoai?: string | null
  },
): Promise<NguoiDung | undefined> {
  if (useMemoryStore) {
    const user = memoryUsers.find(
      (item) => item.maNguoiDung === id,
    )

    if (!user) return undefined

    if (patch.hoTen !== undefined) {
      user.hoTen = patch.hoTen
    }

    if (patch.soDienThoai !== undefined) {
      user.soDienThoai = patch.soDienThoai
    }

    return user
  }

  const result = await pool.query<UserRow>(
    `UPDATE nguoi_dung
     SET ho_ten = COALESCE($2, ho_ten),
         so_dien_thoai = CASE
           WHEN $3 THEN $4
           ELSE so_dien_thoai
         END,
         ngay_cap_nhat = NOW()
     WHERE ma_nguoi_dung_code = $1
        OR (
          ma_nguoi_dung_code IS NULL
          AND 'u' || ma_nguoi_dung::text = $1
        )
     RETURNING ma_nguoi_dung, ma_nguoi_dung_code, ho_ten, email,
               so_dien_thoai, mat_khau_bam, vai_tro, trang_thai, ngay_tao`,
    [
      id,
      patch.hoTen ?? null,
      patch.soDienThoai !== undefined,
      patch.soDienThoai ?? null,
    ],
  )

  const row = result.rows[0]
  return row ? mapUser(row) : undefined
}

// Chỉ trả thông tin công khai, không trả mật khẩu băm.
export function toPublicUser(
  user: NguoiDung,
): NguoiDungCongKhai {
  return {
    maNguoiDung: user.maNguoiDung,
    hoTen: user.hoTen,
    email: user.email,
    soDienThoai: user.soDienThoai,
    vaiTro: user.vaiTro,
    trangThai: user.trangThai,
    ngayTao: user.ngayTao,
  }
}

// Cập nhật mật khẩu người dùng.
export async function updateUserPassword(
  email: string,
  matKhauBam: string,
): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase()

  if (useMemoryStore) {
    const user = memoryUsers.find(
      (item) => item.email.toLowerCase() === normalizedEmail,
    )

    if (!user) return false

    user.matKhauBam = matKhauBam
    return true
  }

  const result = await pool.query(
    `UPDATE nguoi_dung
     SET mat_khau_bam = $1,
         ngay_cap_nhat = NOW()
     WHERE LOWER(email) = $2`,
    [matKhauBam, normalizedEmail],
  )

  return (result.rowCount ?? 0) > 0
}
