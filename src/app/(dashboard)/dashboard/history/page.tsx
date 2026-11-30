import { getMachineOptions, getProductOptions } from "@/lib/data/queries"
import { queryHistoryTable } from "@/lib/data/table-queries"
import { PageHeader } from "@/components/shared/page-header"
import { HistoryClient } from "./history-client"

export default async function HistoryPage() {
  const [historyData, machines, products] = await Promise.all([
    queryHistoryTable({ page: 1, pageSize: 10 }),
    getMachineOptions(),
    getProductOptions(),
  ])

  return (
    <div>
      <PageHeader title="Üretim Geçmişi" />

      <HistoryClient
        initialData={historyData}
        products={products}
        machines={machines}
      />
    </div>
  )
}
