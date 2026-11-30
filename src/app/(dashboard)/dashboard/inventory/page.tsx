import { getCategories, getProducts } from "@/lib/data/queries"
import { queryInventoryTable } from "@/lib/data/table-queries"
import { SYSTEM_CATEGORIES, isSystemCategory } from "@/lib/constants"
import { AddProductDialog } from "./add-product-dialog"
import { PageHeader } from "@/components/shared/page-header"
import { InventoryClient } from "./inventory-client"

export default async function InventoryPage() {
  const [inventoryData, dbCategories, products] = await Promise.all([
    queryInventoryTable({ page: 1, pageSize: 10 }),
    getCategories(),
    getProducts(),
  ])

  const customCategories = Array.from(
    new Set(
      [
        ...dbCategories.map((c) => c.name.trim()),
        ...products.map((p) => p.category?.trim() ?? ""),
      ].filter((c) => c !== "" && !isSystemCategory(c))
    )
  ).sort((a, b) => a.localeCompare(b, "tr-TR"))

  const categories = [...SYSTEM_CATEGORIES, ...customCategories]

  return (
    <div>
      <PageHeader title="Stok Durumu">
        <AddProductDialog categories={categories} />
      </PageHeader>

      <InventoryClient initialData={inventoryData} categories={categories} />
    </div>
  )
}
