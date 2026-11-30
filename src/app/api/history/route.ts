import { NextRequest, NextResponse } from "next/server"
import { queryHistoryTable } from "@/lib/data/table-queries"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const data = await queryHistoryTable({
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
    console.error("GET /api/history error:", error)
    return NextResponse.json(
      { error: "Üretim geçmişi alınamadı." },
      { status: 500 }
    )
  }
}
