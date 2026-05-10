import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { adminAuthAvailable, isAdminRequest } from "@/lib/admin-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  return NextResponse.json({
    configured: adminAuthAvailable(),
    authenticated: isAdminRequest(req),
  })
}
