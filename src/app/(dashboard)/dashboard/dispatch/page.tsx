import { getCustomers, getProductOptions } from "@/lib/data/queries"
import { queryRecentDispatchesTable } from "@/lib/data/table-queries"
import { PageHeader } from "@/components/shared/page-header"
import { DispatchForm } from "./dispatch-form"
import { RecentDispatchesClient } from "./recent-dispatches-client"

export default async function DispatchPage() {
  const [products, customers, dispatchesData] = await Promise.all([
    getProductOptions(),
    getCustomers(),
    queryRecentDispatchesTable({ page: 1, pageSize: 10 }),
  ])

  return (
    <div>
      <PageHeader title="Sevkiyat Girişi" />

      <div className="space-y-7 sm:space-y-10">
        <DispatchForm products={products} customers={customers} />

        <RecentDispatchesClient
          initialData={dispatchesData}
          customers={customers}
          products={products}
        />
      </div>
    </div>
  )
}
