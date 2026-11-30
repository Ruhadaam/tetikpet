import { queryCustomersTable } from "@/lib/data/table-queries"
import { CustomersClient } from "./customers-client"
import { PageHeader } from "@/components/shared/page-header"
import { AddCustomerDialog } from "./add-customer-dialog"

export default async function CustomersPage() {
  const customersData = await queryCustomersTable({ page: 1, pageSize: 10 })

  return (
    <div className="space-y-6">
      <PageHeader title="Müşteri Yönetimi">
        <AddCustomerDialog />
      </PageHeader>

      <CustomersClient initialData={customersData} />
    </div>
  )
}
