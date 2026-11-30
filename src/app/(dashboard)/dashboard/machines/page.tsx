import { queryMachinesTable } from "@/lib/data/table-queries"
import { AddMachineDialog } from "./add-machine-dialog"
import { PageHeader } from "@/components/shared/page-header"
import { MachinesClient } from "./machines-client"

export default async function MachinesPage() {
  const machinesData = await queryMachinesTable({ page: 1, pageSize: 10 })

  return (
    <div>
      <PageHeader title="Makineler">
        <AddMachineDialog />
      </PageHeader>

      <MachinesClient initialData={machinesData} />
    </div>
  )
}
