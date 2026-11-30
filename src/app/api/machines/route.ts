import { NextRequest, NextResponse } from "next/server"
import { queryMachinesTable } from "@/lib/data/table-queries"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const data = await queryMachinesTable({
      page: sp.get("page"),
      pageSize: sp.get("pageSize"),
      search: sp.get("search"),
      sortBy: sp.get("sortBy"),
      sortDir: sp.get("sortDir"),
    })
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("GET /api/machines error:", error)
    return NextResponse.json(
      { error: "Makine listesi alınamadı." },
      { status: 500 }
    )
  }
}
