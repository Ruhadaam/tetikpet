import { getDashboardData } from "@/lib/data/queries"
import { PageHeader } from "@/components/shared/page-header"
import { ActionLink } from "@/components/custom/action-button"
import { Plus } from "lucide-react"
import { DashboardClient } from "./dashboard-client"

export default async function DashboardPage() {
  const data = await getDashboardData()

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Genel Bakış"
      >
        <ActionLink
          href="/dashboard/production"
          size="lg"
          icon={<Plus className="h-4 w-4" />}
        >
          Yeni Üretim Kaydı
        </ActionLink>
      </PageHeader>

      <DashboardClient data={data} />
    </div>
  )
}
