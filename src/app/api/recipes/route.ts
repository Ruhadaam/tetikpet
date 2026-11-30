import { NextRequest, NextResponse } from "next/server"
import { queryRecipesTable } from "@/lib/data/table-queries"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const data = await queryRecipesTable({
      page: sp.get("page"),
      pageSize: sp.get("pageSize"),
      search: sp.get("search"),
      capacity: sp.get("capacity"),
      sortBy: sp.get("sortBy"),
      sortDir: sp.get("sortDir"),
    })
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("GET /api/recipes error:", error)
    return NextResponse.json(
      { error: "Reçete listesi alınamadı." },
      { status: 500 }
    )
  }
}
