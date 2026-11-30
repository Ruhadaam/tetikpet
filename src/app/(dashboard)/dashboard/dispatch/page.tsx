import {
  getCustomerOptions,
  getProductOptions,
} from "@/lib/data/queries"
import { queryRecentDispatchesTable } from "@/lib/data/table-queries"
import { DispatchForm } from "./dispatch-form"
import { PageHeader } from "@/components/shared/page-header"
import { RecentDispatchesClient } from "./recent-dispatches-client"

export default async function DispatchPage() {
  const [products, dispatchesData, customers] = await Promise.all([
    getProductOptions(),
    queryRecentDispatchesTable({ page: 1, pageSize: 10 }),
    getCustomerOptions(),
  ])

  return (
    <div className="space-y-12">
      <PageHeader title="Sevkiyat Girişi" />

      <div className="space-y-16">
        <DispatchForm products={products} customers={customers} />

        <div className="max-w-5xl mx-auto pt-8 border-t border-primary/5">
          <RecentDispatchesClient
            initialData={dispatchesData}
            customers={customers}
          />
        </div>
      </div>
    </div>
  )
}
