import crypto from "node:crypto"

import type { NextRequest } from "next/server"

export const ADMIN_COOKIE_NAME = "bk_admin_session"

const DEFAULT_TTL_SECONDS = 60 * 60 * 8

type AdminTokenPayload = {
  iat: number
  exp: number
  v: 1
}

function getSecret(): string | null {
  const secret = process.env.ADMIN_SECRET?.trim()
  if (!secret || secret.length < 16) return null
  return secret
}

function getPassword(): string | null {
  const pwd = process.env.ADMIN_PASSWORD?.trim()
  if (!pwd) return null
  return pwd
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/")
  const padLen = (4 - (padded.length % 4)) % 4
  return Buffer.from(padded + "=".repeat(padLen), "base64")
}

function sign(payload: string, secret: string): string {
  return base64UrlEncode(crypto.createHmac("sha256", secret).update(payload).digest())
}

function timingSafeEqualString(a: string, b: string): boolean {
  const aBuf = Buffer.from(a)
  const bBuf = Buffer.from(b)
  if (aBuf.length !== bBuf.length) return false
  return crypto.timingSafeEqual(aBuf, bBuf)
}

export function adminAuthAvailable(): boolean {
  return Boolean(getPassword() && getSecret())
}

export function verifyAdminPassword(input: unknown): boolean {
  const pwd = getPassword()
  if (!pwd) return false
  if (typeof input !== "string" || input.length === 0) return false
  return timingSafeEqualString(pwd, input)
}

export function createAdminToken(ttlSeconds = DEFAULT_TTL_SECONDS): {
  token: string
  expiresAt: Date
} | null {
  const secret = getSecret()
  if (!secret) return null

  const now = Math.floor(Date.now() / 1000)
  const payloadObj: AdminTokenPayload = {
    iat: now,
    exp: now + ttlSeconds,
    v: 1,
  }
  const payload = base64UrlEncode(JSON.stringify(payloadObj))
  const sig = sign(payload, secret)
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(payloadObj.exp * 1000),
  }
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token) return false
  const secret = getSecret()
  if (!secret) return false

  const parts = token.split(".")
  if (parts.length !== 2) return false
  const [payload, sig] = parts

  const expected = sign(payload, secret)
  if (!timingSafeEqualString(expected, sig)) return false

  try {
    const decoded = JSON.parse(base64UrlDecode(payload).toString("utf8")) as Partial<AdminTokenPayload>
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.exp !== "number" ||
      typeof decoded.iat !== "number"
    ) {
      return false
    }
    const now = Math.floor(Date.now() / 1000)
    if (decoded.exp < now) return false
    return true
  } catch {
    return false
  }
}

export function isAdminRequest(req: NextRequest): boolean {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value
  return verifyAdminToken(token)
}

export function buildAdminCookieHeader(
  value: string,
  expiresAt: Date | null,
  isSecure: boolean
): string {
  const parts = [
    `${ADMIN_COOKIE_NAME}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ]
  if (isSecure) parts.push("Secure")
  if (expiresAt === null) {
    parts.push("Max-Age=0")
    parts.push("Expires=Thu, 01 Jan 1970 00:00:00 GMT")
  } else {
    parts.push(`Expires=${expiresAt.toUTCString()}`)
  }
  return parts.join("; ")
}
