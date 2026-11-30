import { Navbar } from "@/components/layout/navbar"
import { Sidebar } from "@/components/layout/sidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-dvh bg-background bg-[radial-gradient(ellipse_75%_35%_at_55%_0%,oklch(0.67_0.155_228_/_0.07),transparent)]">
      <Navbar />
      <Sidebar />
      <div className="flex flex-col min-h-dvh pt-16 lg:pl-64">
        <main className="flex-1 w-full max-w-[1380px] mx-auto py-7 px-4 sm:px-6 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  )
}
