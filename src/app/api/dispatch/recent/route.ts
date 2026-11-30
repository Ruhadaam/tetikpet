import { NextRequest, NextResponse } from "next/server"
import { queryRecentDispatchesTable } from "@/lib/data/table-queries"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const data = await queryRecentDispatchesTable({
      page: sp.get("page"),
      pageSize: sp.get("pageSize"),
      search: sp.get("search"),
      customerId: sp.get("customerId"),
      sortBy: sp.get("sortBy"),
      sortDir: sp.get("sortDir"),
    })
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("GET /api/dispatch/recent error:", error)
    return NextResponse.json(
      { error: "Sevkiyat kayıtları alınamadı." },
      { status: 500 }
    )
  }
}
