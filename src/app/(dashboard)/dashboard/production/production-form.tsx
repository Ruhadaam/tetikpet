"use client"

import { useMemo, useState } from "react"
import type {
  MachineOption,
  ProductOption,
  ProductRecipeItem,
  ProductionEntryType,
} from "@/types"
import { createProduction } from "@/actions/data.actions"
import { dispatchTableRefresh } from "@/hooks/use-table-query"
import { isSystemCategory } from "@/lib/constants"
import { GlassCard } from "@/components/shared/glass-card"
import { ActionButton } from "@/components/custom/action-button"
import { StatusBadge } from "@/components/custom/status-badge"
import { SelectField } from "@/components/shared/select-field"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import {
  Factory,
  Box,
  Hash,
  Save,
  Calendar as CalendarIcon,
  ArrowRight,
  AlertTriangle,
  Layers,
  Lock,
  PackagePlus,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn, formatNumber } from "@/lib/utils"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { tr } from "date-fns/locale"

export function ProductionForm({
  products,
  machines,
  recipes,
}: {
  products: ProductOption[]
  machines: MachineOption[]
  recipes: ProductRecipeItem[]
}) {
  const [loading, setLoading] = useState(false)
  const [entryType, setEntryType] = useState<ProductionEntryType>("production")
  const [formData, setFormData] = useState({
    product_id: "",
    machine_id: "",
    quantity: "",
  })
  const [date, setDate] = useState<Date>(() => new Date())

  const isProduction = entryType === "production"

  const productItems = useMemo(
    () =>
      products.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        stock: p.stock_quantity,
      })),
    [products]
  )

  const machineItems = useMemo(
    () => machines.map((m) => ({ id: m.id, name: m.name })),
    [machines]
  )

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === formData.product_id) ?? null,
    [products, formData.product_id]
  )

  const parsedQuantity = Math.max(0, Math.floor(Number(formData.quantity) || 0))

  const materialImpacts = useMemo(() => {
    if (!isProduction || !formData.product_id) return []
    return recipes
      .filter((r) => r.product_id === formData.product_id)
      .map((r) => {
        const currentStock = r.material?.stock_quantity ?? 0
        const required = r.quantity_per_unit * parsedQuantity
        const remaining = currentStock - required
        const isShortage = parsedQuantity > 0 && currentStock < required
        return {
          id: r.id,
          name: r.material?.name ?? "Bilinmeyen Bileşen",
          category: r.material?.category ?? null,
          quantityPerUnit: r.quantity_per_unit,
          currentStock,
          required,
          remaining,
          isShortage,
          missing: Math.max(0, required - currentStock),
        }
      })
  }, [isProduction, recipes, formData.product_id, parsedQuantity])

  const hasShortage = isProduction && materialImpacts.some((m) => m.isShortage)

  const isFormValid =
    formData.product_id !== "" &&
    (!isProduction || formData.machine_id !== "") &&
    parsedQuantity > 0 &&
    Boolean(date) &&
    !hasShortage

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isFormValid) return

    setLoading(true)
    try {
      const isToday = date.toDateString() === new Date().toDateString()
      const payloadDate = isToday ? undefined : date.toISOString()

      await createProduction({
        type: entryType,
        product_id: formData.product_id,
        machine_id: isProduction ? formData.machine_id : null,
        quantity: parsedQuantity,
        created_at: payloadDate,
      })
      toast.success(
        isProduction ? "Üretim kaydı oluşturuldu." : "Stok girişi kaydedildi."
      )
      setFormData((prev) => ({ ...prev, quantity: "" }))
      setDate(new Date())
      dispatchTableRefresh()
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Hata!")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <GlassCard
        title={isProduction ? "Yeni Üretim Girişi" : "Yeni Stok Girişi"}
        noPadding
      >
        <form onSubmit={onSubmit}>
          <div className="p-4 sm:p-6 md:p-7 space-y-5 sm:space-y-6">
            <div className="inline-flex w-full sm:w-auto rounded-xl border border-border/80 bg-muted/40 p-1 gap-1">
              <button
                type="button"
                onClick={() => setEntryType("production")}
                className={cn(
                  "btn-motion flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer",
                  isProduction
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Factory className="h-3.5 w-3.5" />
                Üretim Girişi
              </button>
              <button
                type="button"
                onClick={() => setEntryType("stock_in")}
                className={cn(
                  "btn-motion flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer",
                  !isProduction
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <PackagePlus className="h-3.5 w-3.5" />
                Stok Girişi
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-7">
              <div className="space-y-5">
                <SelectField
                  label="Ürün"
                  icon={<Box className="h-3.5 w-3.5" />}
                  value={formData.product_id}
                  onValueChange={(val) =>
                    setFormData((p) => ({ ...p, product_id: val }))
                  }
                  placeholder={
                    isProduction ? "Üretilen ürünü seçin..." : "Stok eklenecek ürünü seçin..."
                  }
                  items={productItems}
                />

                {isProduction && (
                  <SelectField
                    label="Makine"
                    icon={<Factory className="h-3.5 w-3.5" />}
                    value={formData.machine_id}
                    onValueChange={(val) =>
                      setFormData((p) => ({ ...p, machine_id: val }))
                    }
                    placeholder="Çalışılan makineyi seçin..."
                    items={machineItems}
                  />
                )}
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5 uppercase tracking-[0.08em]">
                    <Hash className="h-3.5 w-3.5" /> Adet
                  </label>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="0"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, quantity: e.target.value }))
                    }
                    className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5 text-lg font-bold font-mono tabular-nums shadow-none"
                    required
                    min="1"
                  />
                </div>

                <div className="space-y-1.5 flex flex-col">
                  <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5 uppercase tracking-[0.08em]">
                    <CalendarIcon className="h-3.5 w-3.5" />{" "}
                    {isProduction ? "Üretim Tarihi" : "Giriş Tarihi"}
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          "h-11 w-full justify-start text-left font-medium shadow-none border-input bg-background hover:border-primary/40 hover:bg-background hover:text-foreground",
                          !date && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span suppressHydrationWarning>
                          {date ? format(date, "PPP", { locale: tr }) : "Tarih seçin"}
                        </span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(d) => d && setDate(d)}
                        locale={tr}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>

            {isProduction && selectedProduct && materialImpacts.length > 0 && (
              <div
                className={cn(
                  "rounded-xl border p-4 space-y-3",
                  hasShortage
                    ? "border-destructive/30 bg-destructive/[0.04]"
                    : "border-border/80 bg-muted/25"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Layers className="h-3.5 w-3.5 text-primary" />
                    Reçete Tüketimi
                  </span>
                  {hasShortage && (
                    <StatusBadge
                      variant="danger"
                      icon={<AlertTriangle className="h-3 w-3" />}
                    >
                      Yetersiz Stok
                    </StatusBadge>
                  )}
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {materialImpacts.map((mat) => (
                    <div
                      key={mat.id}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs",
                        mat.isShortage
                          ? "border-destructive/35 bg-destructive/10 text-destructive"
                          : "border-border/70 bg-background text-foreground"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold truncate inline-flex items-center gap-1">
                          {isSystemCategory(mat.category) && (
                            <Lock className="h-3 w-3 text-primary shrink-0" />
                          )}
                          <span>{mat.name}</span>
                        </p>
                        <p className="text-[11px] opacity-75 font-mono">
                          {mat.quantityPerUnit}× / birim
                          {parsedQuantity > 0
                            ? ` • Toplam -${formatNumber(mat.required)}`
                            : ""}
                        </p>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <span className="font-semibold tabular-nums">
                          {formatNumber(mat.currentStock)}
                        </span>
                        {parsedQuantity > 0 && (
                          <>
                            <span className="mx-1 opacity-60">→</span>
                            <strong
                              className={cn(
                                "tabular-nums",
                                mat.isShortage
                                  ? "text-destructive"
                                  : "text-emerald-600 dark:text-emerald-400"
                              )}
                            >
                              {formatNumber(mat.remaining)}
                            </strong>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border/70 bg-muted/35 px-4 sm:px-6 md:px-7 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-xs">
              {selectedProduct ? (
                <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-1.5 text-emerald-800 dark:text-emerald-300 font-medium">
                  <span>
                    {isProduction ? "Mamul Stok:" : "Mevcut Stok:"}{" "}
                    <strong className="font-mono tabular-nums">
                      {formatNumber(selectedProduct.stock_quantity)}
                    </strong>
                  </span>
                  {parsedQuantity > 0 && (
                    <>
                      <ArrowRight className="h-3.5 w-3.5" />
                      <span>
                        Kayıt Sonrası:{" "}
                        <strong className="font-mono tabular-nums">
                          {formatNumber(selectedProduct.stock_quantity + parsedQuantity)} Adet
                        </strong>
                      </span>
                    </>
                  )}
                </div>
              ) : null}
            </div>

            <ActionButton
              type="submit"
              size="lg"
              icon={<Save className="h-4 w-4" />}
              loading={loading}
              disabled={!isFormValid}
              className="w-full sm:w-auto"
            >
              {isProduction ? "Üretim Kaydını Tamamla" : "Stok Girişini Tamamla"}
            </ActionButton>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
