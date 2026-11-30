import { NextRequest, NextResponse } from "next/server"
import { queryInventoryTable } from "@/lib/data/table-queries"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const data = await queryInventoryTable({
      page: sp.get("page"),
      pageSize: sp.get("pageSize"),
      search: sp.get("search"),
      category: sp.get("category"),
      stockStatus: sp.get("stockStatus"),
      sortBy: sp.get("sortBy"),
      sortDir: sp.get("sortDir"),
    })
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("GET /api/inventory error:", error)
    return NextResponse.json(
      { error: "Envanter verileri alınamadı." },
      { status: 500 }
    )
  }
}
