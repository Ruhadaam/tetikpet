import { NextRequest, NextResponse } from "next/server"
import { queryTodayProductionsTable } from "@/lib/data/table-queries"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const data = await queryTodayProductionsTable({
      page: sp.get("page"),
      pageSize: sp.get("pageSize"),
      search: sp.get("search"),
      type: sp.get("type"),
      machineId: sp.get("machineId"),
      sortBy: sp.get("sortBy"),
      sortDir: sp.get("sortDir"),
    })
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("GET /api/production/today error:", error)
    return NextResponse.json(
      { error: "Bugünün kayıtları alınamadı." },
      { status: 500 }
    )
  }
}
