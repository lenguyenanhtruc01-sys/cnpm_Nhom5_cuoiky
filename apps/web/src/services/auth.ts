
import { requestApi } from './api.ts'

const TOKEN_KEY = 'danang_market_token'

export interface User {
  maNguoiDung: string
  hoTen: string
  email: string
  soDienThoai: string | null
  vaiTro: 'nguoi_dung' | 'quan_tri_vien'
  trangThai: 'hoat_dong' | 'bi_khoa'
  ngayTao: string
}

interface AuthResponse {
  token: string
  user: User
}

interface UserResponse {
  user: User
}

export interface RegisterInput {
  hoTen: string
  email: string
  soDienThoai: string
  matKhau: string
}

export interface LoginInput {
  email: string
  matKhau: string
}

export interface UpdateProfileInput {
  hoTen: string
  soDienThoai: string
}

/** Lấy token đăng nhập đang lưu trên trình duyệt. */
export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

/** Lưu token sau khi đăng ký hoặc đăng nhập thành công. */
function saveAuthToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

/** Xóa token khỏi trình duyệt. */
export function clearAuthToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

/** Đăng ký tài khoản mới. */
export async function register(input: RegisterInput): Promise<User> {
  const result = await requestApi<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: {
      hoTen: input.hoTen.trim(),
      email: input.email.trim(),
      soDienThoai: input.soDienThoai.trim(),
      matKhau: input.matKhau,
    },
  })

  saveAuthToken(result.token)
  return result.user
}

/** Đăng nhập bằng email và mật khẩu. */
export async function login(input: LoginInput): Promise<User> {
  const result = await requestApi<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: {
      email: input.email.trim(),
      matKhau: input.matKhau,
    },
  })

  saveAuthToken(result.token)
  return result.user
}

/** Lấy thông tin tài khoản đang đăng nhập. */
export async function getCurrentUser(): Promise<User> {
  const token = getAuthToken()

  if (!token) {
    throw new Error('Bạn chưa đăng nhập.')
  }

  const result = await requestApi<UserResponse>('/api/auth/me', {
    method: 'GET',
    token,
  })

  return result.user
}

/** Cập nhật họ tên và số điện thoại tài khoản. */
export async function updateProfile(
  input: UpdateProfileInput,
): Promise<User> {
  const token = getAuthToken()

  if (!token) {
    throw new Error('Bạn chưa đăng nhập.')
  }

  const result = await requestApi<UserResponse>('/api/auth/me', {
    method: 'PATCH',
    token,
    body: {
      hoTen: input.hoTen.trim(),
      soDienThoai: input.soDienThoai.trim(),
    },
  })

  return result.user
}

export async function logout(): Promise<void> {
  const token = getAuthToken()

  try {
    if (token) {
      await requestApi<{ message?: string }>('/api/auth/logout', {
        method: 'POST',
        token,
      })
    }
  } finally {
    clearAuthToken()
  }
}

export interface ForgotPasswordResponse {
  message: string
  demoOtp: string
}

export async function requestPasswordReset(
  email: string,
): Promise<ForgotPasswordResponse> {
  return requestApi<ForgotPasswordResponse>('/api/auth/forgot-password', {
    method: 'POST',
    body: { email: email.trim() },
  })
}

export async function resetPassword(
  email: string,
  otp: string,
  matKhauMoi: string,
): Promise<void> {
  await requestApi<{ message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: {
      email: email.trim(),
      otp: otp.trim(),
      matKhauMoi,
    },
  })
}