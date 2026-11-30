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

export async function createDispatch(dispatch: {
  product_id: string
  quantity: number
  customer_id: string
  created_at?: string
}) {
  const [supabase, userId] = await Promise.all([
    getRequestClient(),
    getOptionalUserId(),
  ])

  const { data, error } = await supabase
    .from("dispatches")
    .insert([
      {
        product_id: dispatch.product_id,
        quantity: dispatch.quantity,
        customer_id: dispatch.customer_id,
        created_by: userId,
        ...(dispatch.created_at ? { created_at: dispatch.created_at } : {}),
      },
    ])
    .select("id, product_id, customer_id, quantity, created_by, created_at")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  updateTag(CACHE_TAGS.DISPATCHES)
  updateTag(CACHE_TAGS.PRODUCTS)
  updateTag(CACHE_TAGS.RECIPES)
  revalidatePath("/dashboard/dispatch")
  revalidatePath("/dashboard/inventory")
  revalidatePath("/dashboard/recipes")
  revalidatePath("/dashboard")
  return data as Dispatch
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
