import { Redis } from "@upstash/redis"

/**
 * KV (Upstash Redis) — รองรับทั้ง:
 *  - Vercel Marketplace integration → KV_REST_API_URL / KV_REST_API_TOKEN
 *  - Upstash โดยตรง                  → UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
 *
 * ถ้าไม่มี env เหล่านี้ → คืน null และให้ฝั่งผู้เรียก fallback ไปใช้ filesystem (สำหรับ local dev)
 */

let cached: Redis | null | undefined

function readEnv(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL?.trim() ||
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    ""
  const token =
    process.env.KV_REST_API_TOKEN?.trim() ||
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    ""
  if (!url || !token) return null
  return { url, token }
}

export function getKvClient(): Redis | null {
  if (cached !== undefined) return cached
  const env = readEnv()
  if (!env) {
    cached = null
    return null
  }
  try {
    cached = new Redis({ url: env.url, token: env.token })
  } catch {
    cached = null
  }
  return cached
}

export function isKvConfigured(): boolean {
  return getKvClient() !== null
}

export function kvBackendName(): "upstash" | "file" {
  return isKvConfigured() ? "upstash" : "file"
}
