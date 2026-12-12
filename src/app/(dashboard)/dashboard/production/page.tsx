import {
  getMachineOptions,
  getProductOptions,
  getProductRecipes,
} from "@/lib/data/queries"
import { queryTodayProductionsTable } from "@/lib/data/table-queries"
import { ProductionForm } from "./production-form"
import { PageHeader } from "@/components/shared/page-header"
import { TodayProductionsClient } from "./today-productions-client"

export default async function ProductionEntryPage() {
  const [machines, products, recipes, todayData] = await Promise.all([
    getMachineOptions(),
    getProductOptions(),
    getProductRecipes(),
    queryTodayProductionsTable({ page: 1, pageSize: 10 }),
  ])

  return (
    <div className="space-y-6 sm:space-y-10">
      <PageHeader title="Üretim Girişi" />

      <div className="space-y-7 sm:space-y-12">
        <ProductionForm products={products} machines={machines} recipes={recipes} />

        <div className="max-w-5xl mx-auto pt-4">
          <TodayProductionsClient
            initialData={todayData}
            products={products}
            machines={machines}
          />
        </div>
      </div>
    </div>
  )
}
