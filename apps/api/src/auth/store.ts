import { hashPassword } from './crypto.ts'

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

const seedUsers: NguoiDung[] = [
  {
    maNguoiDung: 'admin1',
    hoTen: 'Quản trị viên DaNang Market',
    email: 'admin@danangmarket.local',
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

const users: NguoiDung[] = [...seedUsers]
let nextUserSeq = 4

export function findUserById(id: string): NguoiDung | undefined {
  return users.find((u) => u.maNguoiDung === id)
}

export function findUserByEmail(email: string): NguoiDung | undefined {
  const normalized = email.trim().toLowerCase()
  return users.find((u) => u.email.toLowerCase() === normalized)
}

export function createUser(input: {
  hoTen: string
  email: string
  soDienThoai: string | null
  matKhauBam: string
}): NguoiDung {
  const user: NguoiDung = {
    maNguoiDung: `u${nextUserSeq++}`,
    hoTen: input.hoTen,
    email: input.email.trim().toLowerCase(),
    soDienThoai: input.soDienThoai,
    matKhauBam: input.matKhauBam,
    vaiTro: 'nguoi_dung',
    trangThai: 'hoat_dong',
    ngayTao: new Date().toISOString(),
  }
  users.push(user)
  return user
}

export function updateUser(
  id: string,
  patch: { hoTen?: string; soDienThoai?: string | null },
): NguoiDung | undefined {
  const user = findUserById(id)
  if (!user) return undefined
  if (patch.hoTen !== undefined) user.hoTen = patch.hoTen
  if (patch.soDienThoai !== undefined) user.soDienThoai = patch.soDienThoai
  return user
}

export function toPublicUser(user: NguoiDung): NguoiDungCongKhai {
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


/** Cập nhật mật khẩu đã được mã hóa của tài khoản. */
export function updateUserPassword(
  email: string,
  matKhauBam: string,
): boolean {
  const user = findUserByEmail(email)

  if (!user) return false

  user.matKhauBam = matKhauBam
  return true
}
