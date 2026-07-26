import { Navbar } from "@/components/layout/navbar"
import { Sidebar } from "@/components/layout/sidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar />
      <div className="flex flex-col min-h-screen pt-20 lg:pl-64">
        <main className="flex-1 w-full max-w-[1400px] mx-auto py-8 px-4 sm:px-6 md:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  )
}
