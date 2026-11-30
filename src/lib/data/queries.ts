import { unstable_cache } from "next/cache"
import type { SupabaseClient } from "@supabase/supabase-js"
import {
  createPublicClient,
  getRequestClient,
  hasSupabaseAuthCookie,
} from "@/lib/supabase/server"
import { getTurkeyStartOfDayISO } from "@/lib/utils"
import type {
  Customer,
  CustomerOption,
  DashboardData,
  DispatchWithRelations,
  Machine,
  MachineOption,
  Product,
  ProductCategory,
  ProductOption,
  ProductRecipeItem,
  ProductionEntryType,
  ProductionWithRelations,
  RecipeProductSummary,
} from "@/types"

export const CACHE_TAGS = {
  MACHINES: "machines",
  PRODUCTS: "products",
  CATEGORIES: "categories",
  RECIPES: "recipes",
  PRODUCTIONS: "productions",
  DISPATCHES: "dispatches",
  CUSTOMERS: "customers",
} as const

function normalizeRelation<T>(rel: T | T[] | null | undefined): T | null {
  if (Array.isArray(rel)) {
    return rel[0] ?? null
  }
  return rel ?? null
}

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

type RawDispatchRow = {
  id: string
  product_id: string
  customer_id: string
  quantity: number
  created_at: string
  products: { sku: string; name: string } | { sku: string; name: string }[] | null
  customers: { name: string; phone: string | null } | { name: string; phone: string | null }[] | null
}

function mapProductionRows(rows: RawProductionRow[] | null): ProductionWithRelations[] {
  if (!rows) return []
  return rows.map((row) => ({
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

function mapDispatchRows(rows: RawDispatchRow[] | null): DispatchWithRelations[] {
  if (!rows) return []
  return rows.map((row) => ({
    id: row.id,
    product_id: row.product_id,
    customer_id: row.customer_id,
    quantity: row.quantity,
    created_at: row.created_at,
    products: normalizeRelation(row.products),
    customers: normalizeRelation(row.customers),
  }))
}

/**
 * Uses `unstable_cache` with a cookie-less client when no auth cookie is present,
 * and falls back to the cookie-bound request client when authenticated so RLS policies apply.
 */
async function runCachedOrDirect<T>(
  keyParts: string[],
  tags: string[],
  queryFn: (supabase: SupabaseClient) => Promise<T>,
  revalidateSeconds = 60
): Promise<T> {
  const isAuthenticated = await hasSupabaseAuthCookie()
  if (isAuthenticated) {
    const supabase = await getRequestClient()
    return queryFn(supabase)
  }

  const cachedFn = unstable_cache(
    async () => {
      const supabase = createPublicClient()
      return queryFn(supabase)
    },
    keyParts,
    { revalidate: revalidateSeconds, tags }
  )

  return cachedFn()
}

export async function getMachines(): Promise<Machine[]> {
  return runCachedOrDirect(
    ["machines-list"],
    [CACHE_TAGS.MACHINES],
    async (supabase) => {
      const { data, error } = await supabase
        .from("machines")
        .select("id, name, created_at")
        .order("name")

      if (error) {
        console.error("Error fetching machines:", error)
        return []
      }
      return (data ?? []) as Machine[]
    }
  )
}

export async function getMachineOptions(): Promise<MachineOption[]> {
  return runCachedOrDirect(
    ["machines-options"],
    [CACHE_TAGS.MACHINES],
    async (supabase) => {
      const { data, error } = await supabase
        .from("machines")
        .select("id, name")
        .order("name")

      if (error) {
        console.error("Error fetching machine options:", error)
        return []
      }
      return (data ?? []) as MachineOption[]
    }
  )
}

export async function getProducts(): Promise<Product[]> {
  return runCachedOrDirect(
    ["products-list"],
    [CACHE_TAGS.PRODUCTS],
    async (supabase) => {
      const { data, error } = await supabase
        .from("products")
        .select("id, sku, name, category, stock_quantity, created_at, updated_at")
        .order("name")

      if (error) {
        console.error("Error fetching products:", error)
        return []
      }
      return (data ?? []) as Product[]
    }
  )
}

export async function getProductOptions(): Promise<ProductOption[]> {
  return runCachedOrDirect(
    ["products-options"],
    [CACHE_TAGS.PRODUCTS],
    async (supabase) => {
      const { data, error } = await supabase
        .from("products")
        .select("id, sku, name, category, stock_quantity")
        .order("name")

      if (error) {
        console.error("Error fetching product options:", error)
        return []
      }
      return (data ?? []) as ProductOption[]
    }
  )
}

export async function getCategories(): Promise<ProductCategory[]> {
  return runCachedOrDirect(
    ["categories-list"],
    [CACHE_TAGS.CATEGORIES],
    async (supabase) => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, is_system, created_at")
        .order("is_system", { ascending: false })
        .order("name")

      if (error) {
        console.error("Error fetching categories:", error)
        return []
      }
      return (data ?? []) as ProductCategory[]
    }
  )
}

type RawRecipeRow = {
  id: string
  product_id: string
  material_id: string
  quantity_per_unit: number
  created_at: string
  product: RecipeProductSummary | RecipeProductSummary[] | null
  material: RecipeProductSummary | RecipeProductSummary[] | null
}

export async function getProductRecipes(): Promise<ProductRecipeItem[]> {
  return runCachedOrDirect(
    ["product-recipes-list"],
    [CACHE_TAGS.RECIPES, CACHE_TAGS.PRODUCTS],
    async (supabase) => {
      const { data, error } = await supabase
        .from("product_recipes")
        .select(
          "id, product_id, material_id, quantity_per_unit, created_at, product:products!product_recipes_product_id_fkey(id, sku, name, category, stock_quantity), material:products!product_recipes_material_id_fkey(id, sku, name, category, stock_quantity)"
        )
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching product recipes:", error)
        return []
      }

      return ((data ?? []) as RawRecipeRow[]).map((row) => ({
        id: row.id,
        product_id: row.product_id,
        material_id: row.material_id,
        quantity_per_unit: row.quantity_per_unit,
        created_at: row.created_at,
        product: normalizeRelation(row.product),
        material: normalizeRelation(row.material),
      }))
    }
  )
}

export async function getCustomers(): Promise<Customer[]> {
  return runCachedOrDirect(
    ["customers-list"],
    [CACHE_TAGS.CUSTOMERS],
    async (supabase) => {
      const { data, error } = await supabase
        .from("customers")
        .select("id, name, phone, created_at")
        .order("name")

      if (error) {
        console.error("Error fetching customers:", error)
        return []
      }
      return (data ?? []) as Customer[]
    }
  )
}

export async function getCustomerOptions(): Promise<CustomerOption[]> {
  return runCachedOrDirect(
    ["customers-options"],
    [CACHE_TAGS.CUSTOMERS],
    async (supabase) => {
      const { data, error } = await supabase
        .from("customers")
        .select("id, name")
        .order("name")

      if (error) {
        console.error("Error fetching customer options:", error)
        return []
      }
      return (data ?? []) as CustomerOption[]
    }
  )
}

export async function getDashboardData(): Promise<DashboardData> {
  const todayStart = getTurkeyStartOfDayISO()

  return runCachedOrDirect(
    ["dashboard-data", todayStart],
    [CACHE_TAGS.MACHINES, CACHE_TAGS.PRODUCTS, CACHE_TAGS.PRODUCTIONS],
    async (supabase) => {
      const [
        machinesCountRes,
        productsCountRes,
        lowStockRes,
        todayQtyRes,
        recentRes,
      ] = await Promise.all([
        supabase.from("machines").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .lt("stock_quantity", 10),
        supabase
          .from("productions")
          .select("quantity")
          .eq("type", "production")
          .gte("created_at", todayStart),
        supabase
          .from("productions")
          .select("id, type, product_id, machine_id, quantity, created_at, products(sku, name), machines(name)")
          .order("created_at", { ascending: false })
          .limit(5),
      ])

      const todayProductionTotal =
        todayQtyRes.data?.reduce((sum, row) => sum + (row.quantity ?? 0), 0) ?? 0

      return {
        machineCount: machinesCountRes.count ?? 0,
        productCount: productsCountRes.count ?? 0,
        lowStockCount: lowStockRes.count ?? 0,
        todayProductionTotal,
        recentProductions: mapProductionRows(recentRes.data as RawProductionRow[] | null),
      }
    }
  )
}

export async function getTodayProductions(): Promise<ProductionWithRelations[]> {
  const todayStart = getTurkeyStartOfDayISO()

  return runCachedOrDirect(
    ["today-productions", todayStart],
    [CACHE_TAGS.PRODUCTIONS, CACHE_TAGS.PRODUCTS, CACHE_TAGS.MACHINES],
    async (supabase) => {
      const { data, error } = await supabase
        .from("productions")
        .select("id, type, product_id, machine_id, quantity, created_at, products(sku, name), machines(name)")
        .gte("created_at", todayStart)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching today's productions:", error)
        return []
      }

      return mapProductionRows(data as RawProductionRow[] | null)
    }
  )
}

export async function getProductionsHistory(
  limit = 100,
  offset = 0
): Promise<{ items: ProductionWithRelations[]; totalCount: number }> {
  return runCachedOrDirect(
    ["productions-history", String(limit), String(offset)],
    [CACHE_TAGS.PRODUCTIONS, CACHE_TAGS.PRODUCTS, CACHE_TAGS.MACHINES],
    async (supabase) => {
      const { data, count, error } = await supabase
        .from("productions")
        .select(
          "id, type, product_id, machine_id, quantity, created_at, products(sku, name), machines(name)",
          { count: "exact" }
        )
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1)

      if (error) {
        console.error("Error fetching productions history:", error)
        return { items: [], totalCount: 0 }
      }

      return {
        items: mapProductionRows(data as RawProductionRow[] | null),
        totalCount: count ?? 0,
      }
    }
  )
}

export async function getRecentDispatches(
  limit = 50
): Promise<{ dispatches: DispatchWithRelations[]; todayTotal: number }> {
  const todayStart = getTurkeyStartOfDayISO()

  return runCachedOrDirect(
    ["recent-dispatches", String(limit), todayStart],
    [CACHE_TAGS.DISPATCHES, CACHE_TAGS.PRODUCTS, CACHE_TAGS.CUSTOMERS],
    async (supabase) => {
      const [recentRes, todayQtyRes] = await Promise.all([
        supabase
          .from("dispatches")
          .select(
            "id, product_id, customer_id, quantity, created_at, products(sku, name), customers(name, phone)"
          )
          .order("created_at", { ascending: false })
          .limit(limit),
        supabase
          .from("dispatches")
          .select("quantity")
          .gte("created_at", todayStart),
      ])

      if (recentRes.error) {
        console.error("Error fetching dispatches:", recentRes.error)
      }

      const todayTotal =
        todayQtyRes.data?.reduce((sum, row) => sum + (row.quantity ?? 0), 0) ?? 0

      return {
        dispatches: mapDispatchRows(recentRes.data as RawDispatchRow[] | null),
        todayTotal,
      }
    }
  )
}
