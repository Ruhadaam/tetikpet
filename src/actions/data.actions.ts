"use server"

import { revalidatePath, updateTag } from "next/cache"
import { getRequestClient, hasSupabaseAuthCookie } from "@/lib/supabase/server"
import { CACHE_TAGS, getProductionsHistory } from "@/lib/data/queries"
import { normalizeCategoryName } from "@/lib/constants"
import type {
  Customer,
  Dispatch,
  Machine,
  Product,
  Production,
  ProductionEntryType,
} from "@/types"

async function ensureCategoryExists(
  supabase: Awaited<ReturnType<typeof getRequestClient>>,
  categoryName: string | null | undefined
) {
  if (!categoryName) return
  const { error } = await supabase
    .from("categories")
    .insert([{ name: categoryName, is_system: false }])

  if (error && error.code !== "23505") {
    console.error("Error saving category:", error)
    return
  }
  updateTag(CACHE_TAGS.CATEGORIES)
}

async function getOptionalUserId() {
  if (!(await hasSupabaseAuthCookie())) {
    return undefined
  }
  const supabase = await getRequestClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user?.id
}

export async function loadMoreProductions(offset: number, limit = 100) {
  return getProductionsHistory(limit, offset)
}

export async function createMachine(name: string) {
  const supabase = await getRequestClient()
  const { data, error } = await supabase
    .from("machines")
    .insert([{ name }])
    .select("id, name, created_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.MACHINES)
  revalidatePath("/dashboard/machines")
  revalidatePath("/dashboard/production")
  revalidatePath("/dashboard/history")
  revalidatePath("/dashboard")
  return data as Machine
}

export async function updateMachine(id: string, name: string) {
  const supabase = await getRequestClient()
  const { data, error } = await supabase
    .from("machines")
    .update({ name })
    .eq("id", id)
    .select("id, name, created_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.MACHINES)
  revalidatePath("/dashboard/machines")
  revalidatePath("/dashboard/production")
  revalidatePath("/dashboard/history")
  revalidatePath("/dashboard")
  return data as Machine
}

export async function deleteMachine(id: string) {
  const supabase = await getRequestClient()
  const { error } = await supabase
    .from("machines")
    .delete()
    .eq("id", id)

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.MACHINES)
  revalidatePath("/dashboard/machines")
  revalidatePath("/dashboard/production")
  revalidatePath("/dashboard/history")
  revalidatePath("/dashboard")
}

export async function createProduct(product: {
  name: string
  sku?: string
  category?: string | null
  stock_quantity: number
}) {
  const supabase = await getRequestClient()
  const normalizedCategory = normalizeCategoryName(product.category)
  const sku =
    product.sku?.trim() ||
    `PRD-${crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`

  const { data, error } = await supabase
    .from("products")
    .insert([
      {
        name: product.name,
        sku,
        category: normalizedCategory,
        stock_quantity: product.stock_quantity,
      },
    ])
    .select("id, sku, name, category, stock_quantity, created_at, updated_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  await ensureCategoryExists(supabase, normalizedCategory)

  updateTag(CACHE_TAGS.PRODUCTS)
  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/inventory")
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard/production")
  revalidatePath("/dashboard/dispatch")
  revalidatePath("/dashboard/history")
  revalidatePath("/dashboard")
  return data as Product
}

export async function updateProduct(
  id: string,
  updates: { name?: string; sku?: string; category?: string | null }
) {
  const supabase = await getRequestClient()
  const normalizedCategory =
    updates.category === undefined
      ? undefined
      : normalizeCategoryName(updates.category)

  const { data, error } = await supabase
    .from("products")
    .update({
      ...(updates.name !== undefined ? { name: updates.name } : {}),
      ...(updates.sku !== undefined ? { sku: updates.sku } : {}),
      ...(normalizedCategory !== undefined ? { category: normalizedCategory } : {}),
    })
    .eq("id", id)
    .select("id, sku, name, category, stock_quantity, created_at, updated_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  if (normalizedCategory) {
    await ensureCategoryExists(supabase, normalizedCategory)
  }

  updateTag(CACHE_TAGS.PRODUCTS)
  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/inventory")
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard/production")
  revalidatePath("/dashboard/dispatch")
  revalidatePath("/dashboard/history")
  revalidatePath("/dashboard")
  return data as Product
}

export async function deleteProduct(id: string) {
  const supabase = await getRequestClient()
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.PRODUCTS)
  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/inventory")
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard/production")
  revalidatePath("/dashboard/dispatch")
  revalidatePath("/dashboard/history")
  revalidatePath("/dashboard")
}

export async function createProduction(production: {
  type?: ProductionEntryType
  product_id: string
  machine_id?: string | null
  quantity: number
  created_at?: string
}) {
  const entryType: ProductionEntryType =
    production.type === "stock_in" ? "stock_in" : "production"
  const machineId = entryType === "production" ? production.machine_id?.trim() || null : null

  if (entryType === "production" && !machineId) {
    throw new Error("Üretim girişi için makine seçimi zorunludur.")
  }

  const [supabase, userId] = await Promise.all([
    getRequestClient(),
    getOptionalUserId(),
  ])

  const { data, error } = await supabase
    .from("productions")
    .insert([
      {
        type: entryType,
        product_id: production.product_id,
        machine_id: machineId,
        quantity: production.quantity,
        created_by: userId,
        ...(production.created_at ? { created_at: production.created_at } : {}),
      },
    ])
    .select("id, type, product_id, machine_id, quantity, created_by, created_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.PRODUCTIONS)
  updateTag(CACHE_TAGS.PRODUCTS)
  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/production")
  revalidatePath("/dashboard/inventory")
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard/history")
  revalidatePath("/dashboard")
  return data as Production
}

export async function updateProduction(
  id: string,
  updates: {
    type: ProductionEntryType
    product_id: string
    machine_id?: string | null
    quantity: number
    created_at?: string
  }
) {
  if (!id) {
    throw new Error("Kayıt kimliği bulunamadı.")
  }
  if (!updates.product_id) {
    throw new Error("Lütfen ürün seçin.")
  }

  const parsedQty = Math.floor(Number(updates.quantity))
  if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
    throw new Error("Adet 0'dan büyük olmalıdır.")
  }

  const entryType: ProductionEntryType =
    updates.type === "stock_in" ? "stock_in" : "production"
  const machineId =
    entryType === "production" ? updates.machine_id?.trim() || null : null

  if (entryType === "production" && !machineId) {
    throw new Error("Üretim girişi için makine seçimi zorunludur.")
  }

  const supabase = await getRequestClient()

  const { data, error } = await supabase
    .from("productions")
    .update({
      type: entryType,
      product_id: updates.product_id,
      machine_id: machineId,
      quantity: parsedQty,
      ...(updates.created_at ? { created_at: updates.created_at } : {}),
    })
    .eq("id", id)
    .select("id, type, product_id, machine_id, quantity, created_by, created_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.PRODUCTIONS)
  updateTag(CACHE_TAGS.PRODUCTS)
  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/production")
  revalidatePath("/dashboard/history")
  revalidatePath("/dashboard/inventory")
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard")
  return data as Production
}

interface DispatchLineInput {
  product_id: string
  package_count: number
  units_per_package: number
}

function normalizeDispatchItems(items: DispatchLineInput[]) {
  if (!items || items.length === 0) {
    throw new Error("En az bir sevkiyat satırı ekleyin.")
  }

  const normalizedItems = items.map((item) => {
    const product_id = item.product_id?.trim() ?? ""
    const package_count = Math.floor(Number(item.package_count))
    const units_per_package = Math.floor(Number(item.units_per_package))
    return {
      product_id,
      package_count,
      units_per_package,
      quantity: package_count * units_per_package,
    }
  })

  for (const item of normalizedItems) {
    if (!item.product_id) {
      throw new Error("Tüm sevkiyat satırlarında ürün seçilmelidir.")
    }
    if (!Number.isFinite(item.package_count) || item.package_count <= 0) {
      throw new Error("Paket sayısı 0'dan büyük olmalıdır.")
    }
    if (!Number.isFinite(item.units_per_package) || item.units_per_package <= 0) {
      throw new Error("Adet değeri 0'dan büyük olmalıdır.")
    }
    if (!Number.isFinite(item.quantity) || item.quantity > 2_147_483_647) {
      throw new Error("Hesaplanan toplam adet izin verilen sınırı aşıyor.")
    }
  }

  return normalizedItems
}

function revalidateDispatchPaths() {
  updateTag(CACHE_TAGS.DISPATCHES)
  updateTag(CACHE_TAGS.PRODUCTS)
  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/dispatch")
  revalidatePath("/dashboard/inventory")
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard")
}

export async function createDispatch(dispatch: {
  customer_id: string
  created_at?: string
  items: DispatchLineInput[]
}) {
  const customerId = dispatch.customer_id?.trim()
  if (!customerId) {
    throw new Error("Lütfen alıcı / müşteri seçin.")
  }

  const normalizedItems = normalizeDispatchItems(dispatch.items)

  const [supabase, userId] = await Promise.all([
    getRequestClient(),
    getOptionalUserId(),
  ])

  const { data: slip, error: slipError } = await supabase
    .from("dispatch_slips")
    .insert([
      {
        customer_id: customerId,
        created_by: userId,
        ...(dispatch.created_at ? { created_at: dispatch.created_at } : {}),
      },
    ])
    .select("id, customer_id, created_by, created_at")
    .single()

  if (slipError || !slip) {
    throw new Error(slipError?.message ?? "Sevkiyat fişi oluşturulamadı.")
  }

  const itemRows = normalizedItems.map((item, idx) => ({
    slip_id: slip.id,
    customer_id: customerId,
    product_id: item.product_id,
    package_count: item.package_count,
    units_per_package: item.units_per_package,
    quantity: item.quantity,
    sort_order: idx,
    created_by: userId,
    ...(dispatch.created_at ? { created_at: dispatch.created_at } : {}),
  }))

  const { data: insertedItems, error: itemsError } = await supabase
    .from("dispatches")
    .insert(itemRows)
    .select(
      "id, slip_id, product_id, customer_id, package_count, units_per_package, quantity, sort_order, created_by, created_at"
    )

  if (itemsError) {
    await supabase.from("dispatch_slips").delete().eq("id", slip.id)
    throw new Error(itemsError.message)
  }

  revalidateDispatchPaths()
  return { ...slip, dispatches: insertedItems ?? [] } as Dispatch
}

export async function updateDispatch(
  id: string,
  dispatch: {
    customer_id: string
    items: DispatchLineInput[]
  }
) {
  const slipId = id?.trim()
  if (!slipId) {
    throw new Error("Sevkiyat fişi kimliği bulunamadı.")
  }

  const customerId = dispatch.customer_id?.trim()
  if (!customerId) {
    throw new Error("Lütfen alıcı / müşteri seçin.")
  }

  const normalizedItems = normalizeDispatchItems(dispatch.items)
  const supabase = await getRequestClient()

  const { data: existingSlip, error: slipFetchError } = await supabase
    .from("dispatch_slips")
    .select("id, customer_id, created_by, created_at")
    .eq("id", slipId)
    .single()

  if (slipFetchError || !existingSlip) {
    throw new Error(slipFetchError?.message ?? "Sevkiyat fişi bulunamadı.")
  }

  const { data: existingItems, error: itemsFetchError } = await supabase
    .from("dispatches")
    .select(
      "product_id, customer_id, package_count, units_per_package, quantity, sort_order, created_by, created_at"
    )
    .eq("slip_id", slipId)
    .order("sort_order", { ascending: true })

  if (itemsFetchError) {
    throw new Error(itemsFetchError.message)
  }

  const { error: slipUpdateError } = await supabase
    .from("dispatch_slips")
    .update({ customer_id: customerId })
    .eq("id", slipId)

  if (slipUpdateError) {
    throw new Error(slipUpdateError.message)
  }

  const { error: deleteItemsError } = await supabase
    .from("dispatches")
    .delete()
    .eq("slip_id", slipId)

  if (deleteItemsError) {
    await supabase
      .from("dispatch_slips")
      .update({ customer_id: existingSlip.customer_id })
      .eq("id", slipId)
    throw new Error(deleteItemsError.message)
  }

  const newRows = normalizedItems.map((item, idx) => ({
    slip_id: slipId,
    customer_id: customerId,
    product_id: item.product_id,
    package_count: item.package_count,
    units_per_package: item.units_per_package,
    quantity: item.quantity,
    sort_order: idx,
    created_by: existingSlip.created_by,
    created_at: existingSlip.created_at,
  }))

  const { data: insertedItems, error: insertError } = await supabase
    .from("dispatches")
    .insert(newRows)
    .select(
      "id, slip_id, product_id, customer_id, package_count, units_per_package, quantity, sort_order, created_by, created_at"
    )

  if (insertError) {
    if (existingItems && existingItems.length > 0) {
      await supabase.from("dispatches").insert(
        existingItems.map((old) => ({
          slip_id: slipId,
          customer_id: old.customer_id,
          product_id: old.product_id,
          package_count: old.package_count,
          units_per_package: old.units_per_package,
          quantity: old.quantity,
          sort_order: old.sort_order,
          created_by: old.created_by,
          created_at: old.created_at,
        }))
      )
    }
    await supabase
      .from("dispatch_slips")
      .update({ customer_id: existingSlip.customer_id })
      .eq("id", slipId)
    throw new Error(insertError.message)
  }

  revalidateDispatchPaths()
  return {
    ...existingSlip,
    customer_id: customerId,
    dispatches: insertedItems ?? [],
  } as Dispatch
}

export async function deleteDispatch(id: string) {
  const slipId = id?.trim()
  if (!slipId) {
    throw new Error("Sevkiyat fişi kimliği bulunamadı.")
  }

  const supabase = await getRequestClient()
  const { error } = await supabase
    .from("dispatch_slips")
    .delete()
    .eq("id", slipId)

  if (error) {
    throw new Error(error.message)
  }

  revalidateDispatchPaths()
}

export async function saveProductRecipe(
  productId: string,
  items: { material_id: string; quantity_per_unit: number }[]
) {
  if (!productId) {
    throw new Error("Lütfen mamul ürünü seçin.")
  }
  if (!items || items.length === 0) {
    throw new Error("Reçetede en az bir bileşen olmalıdır.")
  }

  const normalizedItems = items.map((item) => ({
    product_id: productId,
    material_id: item.material_id,
    quantity_per_unit: Math.floor(Number(item.quantity_per_unit)),
  }))

  for (const item of normalizedItems) {
    if (!item.material_id) {
      throw new Error("Tüm bileşen satırları için hammadde seçilmelidir.")
    }
    if (item.material_id === productId) {
      throw new Error("Bir ürün kendi reçetesinde bileşen olarak seçilemez.")
    }
    if (!Number.isFinite(item.quantity_per_unit) || item.quantity_per_unit <= 0) {
      throw new Error("Bileşen tüketim miktarı en az 1 olmalıdır.")
    }
  }

  const uniqueMaterials = new Set(normalizedItems.map((i) => i.material_id))
  if (uniqueMaterials.size !== normalizedItems.length) {
    throw new Error("Aynı hammadde bir reçeteye birden fazla kez eklenemez.")
  }

  const supabase = await getRequestClient()

  const { error: upsertError } = await supabase
    .from("product_recipes")
    .upsert(normalizedItems, { onConflict: "product_id,material_id" })

  if (upsertError) {
    throw new Error(upsertError.message)
  }

  const { data: existingRows, error: fetchError } = await supabase
    .from("product_recipes")
    .select("id, material_id")
    .eq("product_id", productId)

  if (fetchError) {
    throw new Error(fetchError.message)
  }

  const toDeleteIds = (existingRows ?? [])
    .filter((row) => !uniqueMaterials.has(row.material_id))
    .map((row) => row.id)

  if (toDeleteIds.length > 0) {
    const { error: deleteError } = await supabase
      .from("product_recipes")
      .delete()
      .in("id", toDeleteIds)

    if (deleteError) {
      throw new Error(deleteError.message)
    }
  }

  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard/production")
}

export async function deleteProductRecipe(productId: string) {
  const supabase = await getRequestClient()
  const { error } = await supabase
    .from("product_recipes")
    .delete()
    .eq("product_id", productId)

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard/production")
}

export async function createCustomer(customer: { name: string; phone: string }) {
  const supabase = await getRequestClient()
  const { data, error } = await supabase
    .from("customers")
    .insert([customer])
    .select("id, name, phone, created_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.CUSTOMERS)
  revalidatePath("/dashboard/customers")
  revalidatePath("/dashboard/dispatch")
  return data as Customer
}

export async function updateCustomer(
  id: string,
  updates: { name?: string; phone?: string }
) {
  const supabase = await getRequestClient()
  const { data, error } = await supabase
    .from("customers")
    .update(updates)
    .eq("id", id)
    .select("id, name, phone, created_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.CUSTOMERS)
  revalidatePath("/dashboard/customers")
  revalidatePath("/dashboard/dispatch")
  return data as Customer
}

export async function deleteCustomer(id: string) {
  const supabase = await getRequestClient()
  const { error } = await supabase
    .from("customers")
    .delete()
    .eq("id", id)

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.CUSTOMERS)
  revalidatePath("/dashboard/customers")
  revalidatePath("/dashboard/dispatch")
}
