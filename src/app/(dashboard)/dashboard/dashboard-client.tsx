import Link from "next/link"
import { GlassCard } from "@/components/shared/glass-card"
import { formatNumber, formatTimeTR } from "@/lib/utils"
import type { DashboardData } from "@/types"
import {
  Cpu,
  Package,
  TrendingUp,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  Factory,
  Truck,
} from "lucide-react"

export function DashboardClient({ data }: { data: DashboardData }) {
  const {
    machineCount,
    productCount,
    lowStockCount,
    todayProductionTotal,
    recentProductions,
  } = data

  const healthyCount = Math.max(0, productCount - lowStockCount)
  const healthyPercent =
    productCount > 0 ? Math.round((healthyCount / productCount) * 100) : 100

  const stats = [
    {
      label: "Toplam Makine",
      value: formatNumber(machineCount),
      subtitle: "Aktif hat",
      subtitleColor: "text-muted-foreground",
      SubtitleIcon: Cpu,
      icon: Cpu,
      accentBar: "bg-primary",
      iconWrap: "bg-primary/10 text-primary",
    },
    {
      label: "Kayıtlı Ürün",
      value: formatNumber(productCount),
      subtitle:
        lowStockCount > 0
          ? `${lowStockCount} kritik stok`
          : "Stoklar normal",
      subtitleColor:
        lowStockCount > 0
          ? "text-destructive"
          : "text-emerald-600 dark:text-emerald-400",
      SubtitleIcon: lowStockCount > 0 ? AlertCircle : CheckCircle2,
      icon: Package,
      accentBar: "bg-[var(--brand-cyan)]",
      iconWrap: "bg-[var(--brand-cyan)]/12 text-[#0284c7] dark:text-[#38bdf8]",
    },
    {
      label: "Günlük Üretim",
      value: formatNumber(todayProductionTotal),
      subtitle: "Bugün üretilen",
      subtitleColor: "text-emerald-600 dark:text-emerald-400",
      SubtitleIcon: TrendingUp,
      icon: TrendingUp,
      accentBar: "bg-emerald-500",
      iconWrap: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    },
  ]

  const quickActions = [
    {
      title: "Üretim Girişi",
      href: "/dashboard/production",
      icon: Factory,
      iconTone: "bg-primary/10 text-primary",
    },
    {
      title: "Sevkiyat Girişi",
      href: "/dashboard/dispatch",
      icon: Truck,
      iconTone: "bg-[var(--brand-cyan)]/12 text-[#0284c7] dark:text-[#38bdf8]",
    },
    {
      title: "Stok & Kategoriler",
      href: "/dashboard/inventory",
      icon: Package,
      iconTone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid gap-3.5 sm:gap-5 grid-cols-1 sm:grid-cols-3">
        {stats.map((stat) => (
          <GlassCard key={stat.label} className="relative group">
            <span
              className={`absolute inset-x-0 top-0 h-[3px] ${stat.accentBar}`}
              aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.09em]">
                  {stat.label}
                </p>
                <p className="font-heading text-3xl sm:text-[38px] font-bold tracking-[-0.03em] tabular-nums leading-none">
                  {stat.value}
                </p>
              </div>
              <div
                className={`${stat.iconWrap} flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105`}
              >
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
            <div
              className={`mt-5 pt-3 border-t border-border/60 flex items-center text-xs font-medium ${stat.subtitleColor}`}
            >
              <stat.SubtitleIcon className="mr-1.5 h-3.5 w-3.5 shrink-0" />
              <span>{stat.subtitle}</span>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <GlassCard
          className="lg:col-span-7"
          title="Son Üretim Faaliyetleri"
          action={
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Tüm Geçmiş <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
          noPadding
        >
          <div className="divide-y divide-border/70 list-rows-animate">
            {recentProductions.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 hover:bg-primary/[0.025] transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary border border-primary/10">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {p.products?.name || "Bilinmeyen Ürün"}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Clock className="h-3 w-3" />
                        {formatTimeTR(p.created_at)}
                      </span>
                      <span className="opacity-35">•</span>
                      <span className="truncate">
                        {p.type === "stock_in"
                          ? "Stok Girişi (Dış Alım)"
                          : p.machines?.name || "Bilinmeyen Makine"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="shrink-0 pl-2 sm:pl-3">
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 sm:px-3 py-0.5 sm:py-1 font-mono text-[11px] sm:text-xs font-semibold text-primary tabular-nums">
                    +{formatNumber(p.quantity)} Adet
                  </span>
                </div>
              </div>
            ))}
            {recentProductions.length === 0 && (
              <div className="p-10 text-center text-sm text-muted-foreground italic">
                Henüz üretim kaydı bulunamadı.
              </div>
            )}
          </div>
        </GlassCard>

        <GlassCard
          className="lg:col-span-5"
          title="Hızlı Operasyon & Stok Sağlığı"
        >
          <div className="space-y-5">
            <div className="rounded-xl border border-border/70 bg-muted/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">Stok Sağlığı</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {productCount > 0 ? `${healthyCount}/${productCount} • ` : ""}%{healthyPercent}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-500 transition-[width] duration-300"
                  style={{ width: `${healthyPercent}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              {quickActions.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="btn-motion group flex min-h-[52px] items-center justify-between rounded-xl border border-border/80 bg-background px-3.5 py-3 hover:border-primary/30 hover:bg-primary/[0.025]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconTone}`}
                    >
                      <item.icon className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-semibold text-foreground truncate">
                      {item.title}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
