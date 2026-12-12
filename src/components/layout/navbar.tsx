"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, User, Bell, X } from "lucide-react"
import { useUIStore } from "@/stores/use-ui-store"

export function Navbar() {
  const isSidebarOpen = useUIStore((s) => s.isSidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)

  return (
    <nav className="chrome-bar fixed top-0 left-0 right-0 z-50 w-full pt-[env(safe-area-inset-top)]">
      <div className="flex h-16 w-full items-center justify-between px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-10 w-10 lg:hidden"
            aria-label="Menüyü aç/kapat"
            aria-expanded={isSidebarOpen}
          >
            {isSidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="relative h-10 sm:h-11 w-32 sm:w-44 overflow-hidden transition-transform duration-150 group-hover:scale-[1.02]">
              <img
                src="/TetikpetLogo.png"
                alt="Tetikpet Logo"
                className="h-full w-full object-contain object-left"
              />
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Tesis Çevrimiçi</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-lg hover:bg-secondary"
            aria-label="Bildirimler"
          >
            <Bell className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full border border-border bg-card hover:bg-secondary"
            aria-label="Kullanıcı profili"
          >
            <User className="h-4 w-4 text-foreground" />
          </Button>
        </div>
      </div>
    </nav>
  )
}
