import { NextRequest, NextResponse } from "next/server"
import { queryCustomersTable } from "@/lib/data/table-queries"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const data = await queryCustomersTable({
      page: sp.get("page"),
      pageSize: sp.get("pageSize"),
      search: sp.get("search"),
      hasPhone: sp.get("hasPhone"),
      sortBy: sp.get("sortBy"),
      sortDir: sp.get("sortDir"),
    })
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("GET /api/customers error:", error)
    return NextResponse.json(
      { error: "Müşteri listesi alınamadı." },
      { status: 500 }
    )
  }
}
