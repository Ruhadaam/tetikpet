"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Package,
  Settings,
  History,
  Factory,
  Users,
  Truck,
  Building2,
  Layers,
} from "lucide-react"
import { useUIStore } from "@/stores/use-ui-store"

const sidebarGroups = [
  {
    label: "Operasyon",
    items: [
      { name: "Genel Bakış", href: "/dashboard", icon: LayoutDashboard, disabled: false },
      { name: "Üretim Girişi", href: "/dashboard/production", icon: Factory, disabled: false },
      { name: "Sevkiyat Girişi", href: "/dashboard/dispatch", icon: Truck, disabled: false },
    ],
  },
  {
    label: "Envanter & Kayıt",
    items: [
      { name: "Stok Durumu", href: "/dashboard/inventory", icon: Package, disabled: false },
      { name: "Ürün Reçeteleri", href: "/dashboard/recipes", icon: Layers, disabled: false },
      { name: "Üretim Geçmişi", href: "/dashboard/history", icon: History, disabled: false },
    ],
  },
  {
    label: "Yönetim",
    items: [
      { name: "Müşteriler", href: "/dashboard/customers", icon: Building2, disabled: false },
      { name: "Makineler", href: "/dashboard/machines", icon: Settings, disabled: false },
      { name: "Kullanıcılar", href: "/dashboard/users", icon: Users, disabled: true },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const isSidebarOpen = useUIStore((s) => s.isSidebarOpen)
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)

  useEffect(() => {
    if (!isSidebarOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSidebarOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)

    const isMobile = window.matchMedia("(max-width: 1023px)").matches
    const prevOverflow = document.body.style.overflow
    if (isMobile) {
      document.body.style.overflow = "hidden"
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      if (isMobile) {
        document.body.style.overflow = prevOverflow
      }
    }
  }, [isSidebarOpen, setSidebarOpen])

  return (
    <>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 top-[calc(4rem+env(safe-area-inset-top))] z-30 bg-slate-950/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "rail-sidebar fixed left-0 top-[calc(4rem+env(safe-area-inset-top))] z-40 h-[calc(100dvh-4rem-env(safe-area-inset-top))] w-[min(16rem,82vw)] lg:w-64 transition-transform duration-200 lg:translate-x-0",
          !isSidebarOpen && "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto overscroll-contain px-3.5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <div className="space-y-6">
            {sidebarGroups.map((group) => (
              <div key={group.label}>
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    if (item.disabled) {
                      return (
                        <div
                          key={item.href}
                          aria-disabled="true"
                          className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-white/35 cursor-not-allowed select-none"
                        >
                          <span className="flex items-center">
                            <item.icon className="mr-3 h-4 w-4 text-white/30" />
                            {item.name}
                          </span>
                          <span className="rounded-md bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/55">
                            Yakında
                          </span>
                        </div>
                      )
                    }

                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "group relative flex items-center rounded-lg px-3 py-3 lg:py-2.5 text-sm font-medium transition-colors duration-150",
                          isActive
                            ? "bg-white/[0.11] text-white ring-1 ring-white/[0.12] shadow-sm font-semibold"
                            : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                        )}
                      >
                        {isActive && (
                          <div
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-[#00A4E4] shadow-[0_0_10px_#00A4E4]"
                            aria-hidden="true"
                          />
                        )}
                        <item.icon
                          className={cn(
                            "mr-3 h-4 w-4 transition-colors duration-150",
                            isActive
                              ? "text-[#38BDF8]"
                              : "text-white/55 group-hover:text-white/90"
                          )}
                        />
                        {item.name}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-6">
            <div className="rounded-xl bg-white/[0.05] border border-white/[0.08] p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45 mb-1.5">
                Tetikpet MES
              </p>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium text-white/85">
                  Veritabanı Bağlı
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
