import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export interface TokenPayload {
  sub: string
  email: string
  vaiTro: 'nguoi_dung' | 'quan_tri_vien'
  exp: number
}

let developmentSecret: string | undefined

function getSecret(): string {
  const configured = process.env.JWT_SECRET?.trim()
  if (configured) {
    if (configured.length < 32) {
      throw new Error('JWT_SECRET phải có ít nhất 32 ký tự.')
    }
    return configured
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET bắt buộc trong môi trường production.')
  }

  developmentSecret ??= randomBytes(32).toString('hex')
  return developmentSecret
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const derived = scryptSync(password, salt, 64)
  const storedBuffer = Buffer.from(hash, 'hex')
  if (derived.length !== storedBuffer.length) return false
  return timingSafeEqual(derived, storedBuffer)
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url')
}

export function signToken(
  payload: Omit<TokenPayload, 'exp'>,
  expiresInSeconds = 60 * 60 * 24 * 7,
): string {
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  }
  const encodedBody = toBase64Url(JSON.stringify(body))
  const signature = createHmac('sha256', getSecret())
    .update(`${header}.${encodedBody}`)
    .digest('base64url')
  return `${header}.${encodedBody}.${signature}`
}

export function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [header, encodedBody, signature] = parts
  if (!header || !encodedBody || !signature) return null

  const expected = createHmac('sha256', getSecret())
    .update(`${header}.${encodedBody}`)
    .digest('base64url')

  const sigBuf = Buffer.from(signature)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedBody, 'base64url').toString('utf8'),
    ) as TokenPayload
    if (!parsed.sub || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}
