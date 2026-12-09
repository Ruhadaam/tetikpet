import { getRequestClient } from "@/lib/supabase/server"
import { getTurkeyStartOfDayISO } from "@/lib/utils"
import type {
  Customer,
  DispatchItemWithProduct,
  DispatchWithRelations,
  GroupedRecipe,
  Machine,
  PaginatedResponse,
  Product,
  ProductRecipeItem,
  ProductionEntryType,
  ProductionWithRelations,
  RecipeProductSummary,
  SortDirection,
} from "@/types"

const ALLOWED_PAGE_SIZES = new Set([10, 25, 50])

export interface BaseTableParams {
  page?: number | string | null
  pageSize?: number | string | null
  sortBy?: string | null
  sortDir?: string | null
  search?: string | null
}

export function parsePagination(
  params: BaseTableParams,
  defaultSortDir: SortDirection = "asc"
) {
  const rawPage = Number(params.page)
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1

  const rawPageSize = Number(params.pageSize)
  const pageSize = ALLOWED_PAGE_SIZES.has(rawPageSize) ? rawPageSize : 10

  const sortDir: SortDirection =
    params.sortDir === "asc" || params.sortDir === "desc"
      ? params.sortDir
      : defaultSortDir

  const search = sanitizeIlike(params.search ?? "")

  return { page, pageSize, sortDir, search }
}

export function sanitizeIlike(value: string): string {
  return value.trim().replace(/[,()%*]/g, "")
}

function normalizeRelation<T>(rel: T | T[] | null | undefined): T | null {
  if (Array.isArray(rel)) {
    return rel[0] ?? null
  }
  return rel ?? null
}

function buildEmptyPage<T, M>(
  pageSize: number,
  meta?: M
): PaginatedResponse<T, M> {
  return {
    items: [],
    totalCount: 0,
    page: 1,
    pageSize,
    totalPages: 0,
    ...(meta !== undefined ? { meta } : {}),
  }
}

function computeTotalPages(totalCount: number, pageSize: number): number {
  return totalCount > 0 ? Math.ceil(totalCount / pageSize) : 0
}

/* -------------------------------------------------------------------------- */
/* 1. INVENTORY                                                               */
/* -------------------------------------------------------------------------- */

const INVENTORY_SORT_ALLOWLIST = new Set([
  "name",
  "category",
  "stock_quantity",
  "created_at",
])

export async function queryInventoryTable(
  params: BaseTableParams & {
    category?: string | null
    stockStatus?: string | null
  } = {}
): Promise<PaginatedResponse<Product, { totalStock: number }>> {
  const { page, pageSize, sortDir, search } = parsePagination(params, "asc")
  const sortBy = INVENTORY_SORT_ALLOWLIST.has(params.sortBy ?? "")
    ? (params.sortBy as string)
    : "name"
  const category = (params.category ?? "ALL").trim()
  const stockStatus = (params.stockStatus ?? "ALL").trim()

  const supabase = await getRequestClient()

  const applyFilters = <T extends {
    ilike: (col: string, val: string) => T
    is: (col: string, val: null) => T
    or: (filters: string) => T
    lt: (col: string, val: number) => T
    gte: (col: string, val: number) => T
  }>(
    q: T
  ): T => {
    let next = q
    if (category === "UNCATEGORIZED") {
      next = next.is("category", null)
    } else if (category && category !== "ALL") {
      next = next.ilike("category", category)
    }
    if (stockStatus === "LOW") {
      next = next.lt("stock_quantity", 10)
    } else if (stockStatus === "NORMAL") {
      next = next.gte("stock_quantity", 10)
    }
    if (search) {
      if (category === "UNCATEGORIZED") {
        next = next.ilike("name", `%${search}%`)
      } else {
        next = next.or(`name.ilike.%${search}%,category.ilike.%${search}%`)
      }
    }
    return next
  }

  const runPageQuery = async (targetPage: number) => {
    const from = (targetPage - 1) * pageSize
    const to = from + pageSize - 1
    const base = supabase
      .from("products")
      .select("id, sku, name, category, stock_quantity, created_at, updated_at", {
        count: "exact",
      })
    return applyFilters(base)
      .order(sortBy, {
        ascending: sortDir === "asc",
        ...(sortBy === "category" ? { nullsFirst: false } : {}),
      })
      .order("id", { ascending: true })
      .range(from, to)
  }

  const sumQueryBase = supabase.from("products").select("stock_quantity")
  const [pageRes, sumRes] = await Promise.all([
    runPageQuery(page),
    applyFilters(sumQueryBase),
  ])

  if (pageRes.error) {
    console.error("queryInventoryTable error:", pageRes.error)
    return buildEmptyPage(pageSize, { totalStock: 0 })
  }

  const totalCount = pageRes.count ?? 0
  const totalPages = computeTotalPages(totalCount, pageSize)
  const totalStock =
    sumRes.data?.reduce((acc, row) => acc + (row.stock_quantity ?? 0), 0) ?? 0

  if (totalPages > 0 && page > totalPages) {
    const clampedRes = await runPageQuery(totalPages)
    return {
      items: (clampedRes.data ?? []) as Product[],
      totalCount,
      page: totalPages,
      pageSize,
      totalPages,
      meta: { totalStock },
    }
  }

  return {
    items: (pageRes.data ?? []) as Product[],
    totalCount,
    page: totalPages === 0 ? 1 : page,
    pageSize,
    totalPages,
    meta: { totalStock },
  }
}

/* -------------------------------------------------------------------------- */
/* 2. MACHINES                                                                */
/* -------------------------------------------------------------------------- */

const MACHINES_SORT_ALLOWLIST = new Set(["name", "created_at"])

export async function queryMachinesTable(
  params: BaseTableParams = {}
): Promise<PaginatedResponse<Machine>> {
  const { page, pageSize, sortDir, search } = parsePagination(params, "asc")
  const sortBy = MACHINES_SORT_ALLOWLIST.has(params.sortBy ?? "")
    ? (params.sortBy as string)
    : "name"

  const supabase = await getRequestClient()

  const runPageQuery = async (targetPage: number) => {
    const from = (targetPage - 1) * pageSize
    const to = from + pageSize - 1
    let q = supabase
      .from("machines")
      .select("id, name, created_at", { count: "exact" })
    if (search) {
      q = q.ilike("name", `%${search}%`)
    }
    return q
      .order(sortBy, { ascending: sortDir === "asc" })
      .order("id", { ascending: true })
      .range(from, to)
  }

  const res = await runPageQuery(page)
  if (res.error) {
    console.error("queryMachinesTable error:", res.error)
    return buildEmptyPage(pageSize)
  }

  const totalCount = res.count ?? 0
  const totalPages = computeTotalPages(totalCount, pageSize)

  if (totalPages > 0 && page > totalPages) {
    const clamped = await runPageQuery(totalPages)
    return {
      items: (clamped.data ?? []) as Machine[],
      totalCount,
      page: totalPages,
      pageSize,
      totalPages,
    }
  }

  return {
    items: (res.data ?? []) as Machine[],
    totalCount,
    page: totalPages === 0 ? 1 : page,
    pageSize,
    totalPages,
  }
}

/* -------------------------------------------------------------------------- */
/* 3. CUSTOMERS                                                               */
/* -------------------------------------------------------------------------- */

const CUSTOMERS_SORT_ALLOWLIST = new Set(["name", "phone", "created_at"])

export async function queryCustomersTable(
  params: BaseTableParams & { hasPhone?: string | null } = {}
): Promise<PaginatedResponse<Customer>> {
  const { page, pageSize, sortDir, search } = parsePagination(params, "asc")
  const sortBy = CUSTOMERS_SORT_ALLOWLIST.has(params.sortBy ?? "")
    ? (params.sortBy as string)
    : "name"
  const hasPhone = (params.hasPhone ?? "ALL").trim()

  const supabase = await getRequestClient()

  const runPageQuery = async (targetPage: number) => {
    const from = (targetPage - 1) * pageSize
    const to = from + pageSize - 1
    let q = supabase
      .from("customers")
      .select("id, name, phone, created_at", { count: "exact" })

    if (hasPhone === "YES") {
      q = q.not("phone", "is", null).neq("phone", "")
    } else if (hasPhone === "NO") {
      q = q.or("phone.is.null,phone.eq.")
    }

    if (search) {
      if (hasPhone === "NO") {
        q = q.ilike("name", `%${search}%`)
      } else {
        q = q.or(`name.ilike.%${search}%,phone.ilike.%${search}%`)
      }
    }

    return q
      .order(sortBy, {
        ascending: sortDir === "asc",
        ...(sortBy === "phone" ? { nullsFirst: false } : {}),
      })
      .order("id", { ascending: true })
      .range(from, to)
  }

  const res = await runPageQuery(page)
  if (res.error) {
    console.error("queryCustomersTable error:", res.error)
    return buildEmptyPage(pageSize)
  }

  const totalCount = res.count ?? 0
  const totalPages = computeTotalPages(totalCount, pageSize)

  if (totalPages > 0 && page > totalPages) {
    const clamped = await runPageQuery(totalPages)
    return {
      items: (clamped.data ?? []) as Customer[],
      totalCount,
      page: totalPages,
      pageSize,
      totalPages,
    }
  }

  return {
    items: (res.data ?? []) as Customer[],
    totalCount,
    page: totalPages === 0 ? 1 : page,
    pageSize,
    totalPages,
  }
}

/* -------------------------------------------------------------------------- */
/* 4. RECIPES                                                                 */
/* -------------------------------------------------------------------------- */

const RECIPES_SORT_ALLOWLIST = new Set([
  "product_name",
  "components_count",
  "max_producible",
])

type RawRecipeRow = {
  id: string
  product_id: string
  material_id: string
  quantity_per_unit: number
  created_at: string
  product: RecipeProductSummary | RecipeProductSummary[] | null
  material: RecipeProductSummary | RecipeProductSummary[] | null
}

export async function queryRecipesTable(
  params: BaseTableParams & { capacity?: string | null } = {}
): Promise<PaginatedResponse<GroupedRecipe>> {
  const { page, pageSize, sortDir, search } = parsePagination(params, "asc")
  const sortBy = RECIPES_SORT_ALLOWLIST.has(params.sortBy ?? "")
    ? (params.sortBy as string)
    : "product_name"
  const capacity = (params.capacity ?? "ALL").trim()

  const supabase = await getRequestClient()
  const { data, error } = await supabase
    .from("product_recipes")
    .select(
      "id, product_id, material_id, quantity_per_unit, created_at, product:products!product_recipes_product_id_fkey(id, sku, name, category, stock_quantity), material:products!product_recipes_material_id_fkey(id, sku, name, category, stock_quantity)"
    )
    .order("created_at", { ascending: false })

  if (error) {
    console.error("queryRecipesTable error:", error)
    return buildEmptyPage(pageSize)
  }

  const rows: ProductRecipeItem[] = ((data ?? []) as RawRecipeRow[]).map((row) => ({
    id: row.id,
    product_id: row.product_id,
    material_id: row.material_id,
    quantity_per_unit: row.quantity_per_unit,
    created_at: row.created_at,
    product: normalizeRelation(row.product),
    material: normalizeRelation(row.material),
  }))

  const map = new Map<
    string,
    { product: RecipeProductSummary; items: ProductRecipeItem[] }
  >()
  for (const row of rows) {
    if (!row.product) continue
    const existing = map.get(row.product_id)
    if (existing) {
      existing.items.push(row)
    } else {
      map.set(row.product_id, { product: row.product, items: [row] })
    }
  }

  let groups: GroupedRecipe[] = Array.from(map.values()).map((entry) => {
    const capacities = entry.items.map((item) => {
      const stock = item.material?.stock_quantity ?? 0
      return Math.max(0, Math.floor(stock / item.quantity_per_unit))
    })
    return {
      ...entry,
      maxProducible: capacities.length > 0 ? Math.min(...capacities) : 0,
    }
  })

  if (search) {
    const q = search.toLocaleLowerCase("tr-TR")
    groups = groups.filter(
      (g) =>
        g.product.name.toLocaleLowerCase("tr-TR").includes(q) ||
        g.items.some((item) =>
          (item.material?.name ?? "").toLocaleLowerCase("tr-TR").includes(q)
        )
    )
  }

  if (capacity === "AVAILABLE") {
    groups = groups.filter((g) => g.maxProducible > 0)
  } else if (capacity === "SHORTAGE") {
    groups = groups.filter((g) => g.maxProducible === 0)
  }

  const dir = sortDir === "asc" ? 1 : -1
  groups.sort((a, b) => {
    if (sortBy === "components_count") {
      const diff = a.items.length - b.items.length
      return diff !== 0 ? diff * dir : a.product.name.localeCompare(b.product.name, "tr-TR")
    }
    if (sortBy === "max_producible") {
      const diff = a.maxProducible - b.maxProducible
      return diff !== 0 ? diff * dir : a.product.name.localeCompare(b.product.name, "tr-TR")
    }
    return a.product.name.localeCompare(b.product.name, "tr-TR") * dir
  })

  const totalCount = groups.length
  const totalPages = computeTotalPages(totalCount, pageSize)
  const effectivePage = totalPages > 0 ? Math.min(page, totalPages) : 1
  const from = (effectivePage - 1) * pageSize

  return {
    items: groups.slice(from, from + pageSize),
    totalCount,
    page: effectivePage,
    pageSize,
    totalPages,
  }
}

/* -------------------------------------------------------------------------- */
/* 5 & 6. PRODUCTIONS / STOCK IN HISTORY & TODAY                              */
/* -------------------------------------------------------------------------- */

const PRODUCTIONS_SORT_ALLOWLIST = new Set(["created_at", "quantity", "type"])

type RawProductionRow = {
  id: string
  type: ProductionEntryType | null
  product_id: string
  machine_id: string | null
  quantity: number
  created_at: string
  products: { sku: string; name: string } | { sku: string; name: string }[] | null
  machines: { name: string } | { name: string }[] | null
}

async function resolveProductionSearchIds(
  supabase: Awaited<ReturnType<typeof getRequestClient>>,
  search: string
): Promise<{
  searchProductIds: string[]
  searchMachineIds: string[]
  noMatch: boolean
}> {
  if (!search) {
    return { searchProductIds: [], searchMachineIds: [], noMatch: false }
  }
  const [prodRes, machRes] = await Promise.all([
    supabase.from("products").select("id").ilike("name", `%${search}%`).limit(200),
    supabase.from("machines").select("id").ilike("name", `%${search}%`).limit(200),
  ])
  const searchProductIds = (prodRes.data ?? []).map((r) => r.id)
  const searchMachineIds = (machRes.data ?? []).map((r) => r.id)

  return {
    searchProductIds,
    searchMachineIds,
    noMatch: searchProductIds.length === 0 && searchMachineIds.length === 0,
  }
}

type ProductionFilterBuilder = {
  gte: (col: string, val: string) => ProductionFilterBuilder
  eq: (col: string, val: string) => ProductionFilterBuilder
  in: (col: string, vals: string[]) => ProductionFilterBuilder
  or: (filters: string) => ProductionFilterBuilder
}

function applyProductionFilters<T extends object>(
  q: T,
  opts: {
    todayStart: string | null
    entryType: string
    machineId: string
    search: string
    searchProductIds: string[]
    searchMachineIds: string[]
  }
): T {
  let next = q as unknown as ProductionFilterBuilder
  if (opts.todayStart) {
    next = next.gte("created_at", opts.todayStart)
  }
  if (opts.entryType === "production" || opts.entryType === "stock_in") {
    next = next.eq("type", opts.entryType)
  }
  if (opts.machineId && opts.machineId !== "ALL") {
    next = next.eq("machine_id", opts.machineId)
  }
  if (opts.search) {
    const clauses: string[] = []
    if (opts.searchProductIds.length > 0) {
      clauses.push(`product_id.in.(${opts.searchProductIds.join(",")})`)
    }
    if (opts.searchMachineIds.length > 0) {
      clauses.push(`machine_id.in.(${opts.searchMachineIds.join(",")})`)
    }
    if (clauses.length === 1 && opts.searchProductIds.length > 0) {
      next = next.in("product_id", opts.searchProductIds)
    } else if (clauses.length === 1 && opts.searchMachineIds.length > 0) {
      next = next.in("machine_id", opts.searchMachineIds)
    } else if (clauses.length === 2) {
      next = next.or(clauses.join(","))
    }
  }
  return next as unknown as T
}

function mapRawProductionRows(
  rows: RawProductionRow[] | null
): ProductionWithRelations[] {
  return (rows ?? []).map((row) => ({
    id: row.id,
    type: row.type ?? "production",
    product_id: row.product_id,
    machine_id: row.machine_id,
    quantity: row.quantity,
    created_at: row.created_at,
    products: normalizeRelation(row.products),
    machines: normalizeRelation(row.machines),
  }))
}

async function queryProductionsInternal<M = undefined>(
  params: BaseTableParams & {
    type?: string | null
    machineId?: string | null
  },
  todayOnly: boolean
): Promise<PaginatedResponse<ProductionWithRelations, M>> {
  const { page, pageSize, sortDir, search } = parsePagination(params, "desc")
  const sortBy = PRODUCTIONS_SORT_ALLOWLIST.has(params.sortBy ?? "")
    ? (params.sortBy as string)
    : "created_at"
  const entryType = (params.type ?? "ALL").trim()
  const machineId = (params.machineId ?? "ALL").trim()
  const todayStart = todayOnly ? getTurkeyStartOfDayISO() : null

  const supabase = await getRequestClient()

  const { searchProductIds, searchMachineIds, noMatch } =
    await resolveProductionSearchIds(supabase, search)

  if (noMatch) {
    const emptyMeta = (todayOnly ? { totalQuantity: 0 } : undefined) as M
    return buildEmptyPage(pageSize, emptyMeta)
  }

  const filterOpts = {
    todayStart,
    entryType,
    machineId,
    search,
    searchProductIds,
    searchMachineIds,
  }

  const runPageQuery = async (targetPage: number) => {
    const from = (targetPage - 1) * pageSize
    const to = from + pageSize - 1
    const base = supabase
      .from("productions")
      .select(
        "id, type, product_id, machine_id, quantity, created_at, products(sku, name), machines(name)",
        { count: "exact" }
      )
    return applyProductionFilters(base, filterOpts)
      .order(sortBy, { ascending: sortDir === "asc" })
      .order("id", { ascending: false })
      .range(from, to)
  }

  const runSumQuery = async (): Promise<{
    data: { quantity: number | null }[] | null
    error: unknown
  }> => {
    if (!todayOnly) return { data: null, error: null }
    const base = supabase.from("productions").select("quantity")
    const { data, error } = await applyProductionFilters(base, filterOpts)
    return {
      data: (data as { quantity: number | null }[] | null) ?? null,
      error,
    }
  }

  const [pageRes, sumRes] = await Promise.all([runPageQuery(page), runSumQuery()])

  if (pageRes.error) {
    console.error("queryProductionsInternal error:", pageRes.error)
    const emptyMeta = (todayOnly ? { totalQuantity: 0 } : undefined) as M
    return buildEmptyPage(pageSize, emptyMeta)
  }

  const totalCount = pageRes.count ?? 0
  const totalPages = computeTotalPages(totalCount, pageSize)
  const meta = (
    todayOnly
      ? {
          totalQuantity:
            sumRes.data?.reduce((acc, row) => acc + (row.quantity ?? 0), 0) ?? 0,
        }
      : undefined
  ) as M

  if (totalPages > 0 && page > totalPages) {
    const clampedRes = await runPageQuery(totalPages)
    return {
      items: mapRawProductionRows(clampedRes.data as RawProductionRow[] | null),
      totalCount,
      page: totalPages,
      pageSize,
      totalPages,
      ...(meta !== undefined ? { meta } : {}),
    }
  }

  return {
    items: mapRawProductionRows(pageRes.data as RawProductionRow[] | null),
    totalCount,
    page: totalPages === 0 ? 1 : page,
    pageSize,
    totalPages,
    ...(meta !== undefined ? { meta } : {}),
  }
}

export async function queryHistoryTable(
  params: BaseTableParams & { type?: string | null; machineId?: string | null } = {}
): Promise<PaginatedResponse<ProductionWithRelations>> {
  return queryProductionsInternal(params, false)
}

export async function queryTodayProductionsTable(
  params: BaseTableParams & { type?: string | null; machineId?: string | null } = {}
): Promise<PaginatedResponse<ProductionWithRelations, { totalQuantity: number }>> {
  return queryProductionsInternal<{ totalQuantity: number }>(params, true)
}

export interface TodayProductionsReport {
  items: ProductionWithRelations[]
  totalCount: number
  totalQuantity: number
  productionTotal: number
  stockInTotal: number
  machineName: string | null
}

export async function queryTodayProductionsReport(
  params: Pick<BaseTableParams, "search" | "sortBy" | "sortDir"> & {
    type?: string | null
    machineId?: string | null
  } = {}
): Promise<TodayProductionsReport> {
  const { sortDir, search } = parsePagination(params, "desc")
  const sortBy = PRODUCTIONS_SORT_ALLOWLIST.has(params.sortBy ?? "")
    ? (params.sortBy as string)
    : "created_at"
  const entryType = (params.type ?? "ALL").trim()
  const machineId = (params.machineId ?? "ALL").trim()
  const todayStart = getTurkeyStartOfDayISO()

  const supabase = await getRequestClient()

  const [{ searchProductIds, searchMachineIds, noMatch }, machineRes] =
    await Promise.all([
      resolveProductionSearchIds(supabase, search),
      machineId && machineId !== "ALL"
        ? supabase.from("machines").select("name").eq("id", machineId).maybeSingle()
        : Promise.resolve({ data: null }),
    ])

  const machineName = machineRes.data?.name ?? null

  if (noMatch) {
    return {
      items: [],
      totalCount: 0,
      totalQuantity: 0,
      productionTotal: 0,
      stockInTotal: 0,
      machineName,
    }
  }

  const filterOpts = {
    todayStart,
    entryType,
    machineId,
    search,
    searchProductIds,
    searchMachineIds,
  }

  const batchSize = 1000
  let offset = 0
  const allRows: RawProductionRow[] = []

  while (true) {
    const { data, error } = await applyProductionFilters(
      supabase
        .from("productions")
        .select(
          "id, type, product_id, machine_id, quantity, created_at, products(sku, name), machines(name)"
        ),
      filterOpts
    )
      .order(sortBy, { ascending: sortDir === "asc" })
      .order("id", { ascending: false })
      .range(offset, offset + batchSize - 1)

    if (error) {
      console.error("queryTodayProductionsReport error:", error)
      break
    }

    const batch = (data ?? []) as RawProductionRow[]
    allRows.push(...batch)
    if (batch.length < batchSize) break
    offset += batchSize
  }

  const items = mapRawProductionRows(allRows)
  let totalQuantity = 0
  let productionTotal = 0
  let stockInTotal = 0

  for (const item of items) {
    totalQuantity += item.quantity
    if (item.type === "stock_in") {
      stockInTotal += item.quantity
    } else {
      productionTotal += item.quantity
    }
  }

  return {
    items,
    totalCount: items.length,
    totalQuantity,
    productionTotal,
    stockInTotal,
    machineName,
  }
}

/* -------------------------------------------------------------------------- */
/* 7. RECENT DISPATCHES                                                       */
/* -------------------------------------------------------------------------- */

const DISPATCHES_SORT_ALLOWLIST = new Set(["created_at"])

type RawDispatchItemRow = {
  id: string
  slip_id: string | null
  product_id: string
  package_count: number
  units_per_package: number
  quantity: number
  sort_order: number
  created_at: string
  products: { sku: string; name: string } | { sku: string; name: string }[] | null
}

type RawDispatchRow = {
  id: string
  customer_id: string
  created_at: string
  customers: { name: string; phone: string | null } | { name: string; phone: string | null }[] | null
  dispatches: RawDispatchItemRow[] | null
}

export async function queryRecentDispatchesTable(
  params: BaseTableParams & { customerId?: string | null } = {}
): Promise<PaginatedResponse<DispatchWithRelations, { todayTotal: number }>> {
  const { page, pageSize, sortDir, search } = parsePagination(params, "desc")
  const sortBy = DISPATCHES_SORT_ALLOWLIST.has(params.sortBy ?? "")
    ? (params.sortBy as string)
    : "created_at"
  const customerId = (params.customerId ?? "ALL").trim()
  const todayStart = getTurkeyStartOfDayISO()

  const supabase = await getRequestClient()

  let searchSlipIds: string[] = []
  let searchCustomerIds: string[] = []
  if (search) {
    const rawSlipSearch = search.replace(/^#/, "").trim()
    const slipCodeQuery =
      rawSlipSearch.length > 8 && /^[0-9a-f-]+$/i.test(rawSlipSearch)
        ? rawSlipSearch.replace(/-/g, "").slice(0, 8)
        : rawSlipSearch

    const [prodRes, custRes, slipCodeRes] = await Promise.all([
      supabase.from("products").select("id").ilike("name", `%${search}%`).limit(200),
      supabase.from("customers").select("id").ilike("name", `%${search}%`).limit(200),
      slipCodeQuery
        ? supabase
            .from("dispatch_slips")
            .select("id")
            .ilike("slip_code", `%${slipCodeQuery}%`)
            .limit(200)
        : Promise.resolve({ data: [] as { id: string }[] }),
    ])
    const searchProductIds = (prodRes.data ?? []).map((r) => r.id)
    searchCustomerIds = (custRes.data ?? []).map((r) => r.id)

    const matchedSlipIds = new Set<string>(
      (slipCodeRes.data ?? []).map((r) => r.id)
    )

    if (searchProductIds.length > 0) {
      const { data: slipMatchRows } = await supabase
        .from("dispatches")
        .select("slip_id")
        .in("product_id", searchProductIds)
        .not("slip_id", "is", null)
        .limit(500)
      for (const row of slipMatchRows ?? []) {
        if (row.slip_id) {
          matchedSlipIds.add(row.slip_id)
        }
      }
    }

    searchSlipIds = Array.from(matchedSlipIds)

    if (searchSlipIds.length === 0 && searchCustomerIds.length === 0) {
      const todayRes = await supabase
        .from("dispatches")
        .select("quantity")
        .gte("created_at", todayStart)
      const todayTotal =
        todayRes.data?.reduce((acc, row) => acc + (row.quantity ?? 0), 0) ?? 0
      return buildEmptyPage(pageSize, { todayTotal })
    }
  }

  const applyFilters = <T extends {
    eq: (col: string, val: string) => T
    in: (col: string, vals: string[]) => T
    or: (filters: string) => T
  }>(
    q: T
  ): T => {
    let next = q
    if (customerId && customerId !== "ALL") {
      next = next.eq("customer_id", customerId)
    }
    if (search) {
      if (searchSlipIds.length > 0 && searchCustomerIds.length > 0) {
        next = next.or(
          `id.in.(${searchSlipIds.join(",")}),customer_id.in.(${searchCustomerIds.join(",")})`
        )
      } else if (searchSlipIds.length > 0) {
        next = next.in("id", searchSlipIds)
      } else if (searchCustomerIds.length > 0) {
        next = next.in("customer_id", searchCustomerIds)
      }
    }
    return next
  }

  const runPageQuery = async (targetPage: number) => {
    const from = (targetPage - 1) * pageSize
    const to = from + pageSize - 1
    const base = supabase
      .from("dispatch_slips")
      .select(
        "id, customer_id, created_at, customers(name, phone), dispatches(id, slip_id, product_id, package_count, units_per_package, quantity, sort_order, created_at, products(sku, name))",
        { count: "exact" }
      )
    return applyFilters(base)
      .order(sortBy, { ascending: sortDir === "asc" })
      .order("id", { ascending: false })
      .range(from, to)
  }

  const [pageRes, todayRes] = await Promise.all([
    runPageQuery(page),
    supabase.from("dispatches").select("quantity").gte("created_at", todayStart),
  ])

  const todayTotal =
    todayRes.data?.reduce((acc, row) => acc + (row.quantity ?? 0), 0) ?? 0

  if (pageRes.error) {
    console.error("queryRecentDispatchesTable error:", pageRes.error)
    return buildEmptyPage(pageSize, { todayTotal })
  }

  const totalCount = pageRes.count ?? 0
  const totalPages = computeTotalPages(totalCount, pageSize)

  const mapRows = (rows: RawDispatchRow[] | null): DispatchWithRelations[] =>
    (rows ?? []).map((row) => {
      const items: DispatchItemWithProduct[] = (row.dispatches ?? [])
        .map((item) => ({
          id: item.id,
          slip_id: item.slip_id,
          product_id: item.product_id,
          package_count: item.package_count,
          units_per_package: item.units_per_package,
          quantity: item.quantity,
          sort_order: item.sort_order,
          created_at: item.created_at,
          products: normalizeRelation(item.products),
        }))
        .sort((a, b) => a.sort_order - b.sort_order)

      let total_packages = 0
      let total_quantity = 0
      for (const item of items) {
        total_packages += item.package_count
        total_quantity += item.quantity
      }

      return {
        id: row.id,
        customer_id: row.customer_id,
        created_at: row.created_at,
        customers: normalizeRelation(row.customers),
        items,
        total_packages,
        total_quantity,
      }
    })

  if (totalPages > 0 && page > totalPages) {
    const clampedRes = await runPageQuery(totalPages)
    return {
      items: mapRows(clampedRes.data as RawDispatchRow[] | null),
      totalCount,
      page: totalPages,
      pageSize,
      totalPages,
      meta: { todayTotal },
    }
  }

  return {
    items: mapRows(pageRes.data as RawDispatchRow[] | null),
    totalCount,
    page: totalPages === 0 ? 1 : page,
    pageSize,
    totalPages,
    meta: { todayTotal },
  }
}
