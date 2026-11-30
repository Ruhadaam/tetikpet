"use client"

import { useMemo, useState } from "react"
import type { CustomerOption, ProductOption } from "@/types"
import { createDispatch } from "@/actions/data.actions"
import { dispatchTableRefresh } from "@/hooks/use-table-query"
import { GlassCard } from "@/components/shared/glass-card"
import { ActionButton } from "@/components/custom/action-button"
import { SelectField } from "@/components/shared/select-field"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import {
  Box,
  Hash,
  User,
  Send,
  Calendar as CalendarIcon,
  ArrowRight,
  AlertTriangle,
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

export function DispatchForm({
  products,
  customers,
}: {
  products: ProductOption[]
  customers: CustomerOption[]
}) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    product_id: "",
    customer_id: "",
    quantity: "",
  })
  const [date, setDate] = useState<Date>(() => new Date())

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

  const customerItems = useMemo(
    () => customers.map((c) => ({ id: c.id, name: c.name })),
    [customers]
  )

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === formData.product_id) ?? null,
    [products, formData.product_id]
  )

  const parsedQuantity = Math.max(0, Number(formData.quantity) || 0)
  const projectedStock = selectedProduct
    ? selectedProduct.stock_quantity - parsedQuantity
    : 0
  const exceedsStock = Boolean(selectedProduct && parsedQuantity > selectedProduct.stock_quantity)

  const isFormValid =
    formData.product_id !== "" &&
    formData.customer_id !== "" &&
    parsedQuantity > 0 &&
    Boolean(date)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isFormValid) return

    setLoading(true)
    try {
      const isToday = date.toDateString() === new Date().toDateString()
      const payloadDate = isToday ? undefined : date.toISOString()

      await createDispatch({
        product_id: formData.product_id,
        customer_id: formData.customer_id,
        quantity: parsedQuantity,
        created_at: payloadDate,
      })
      toast.success("Sevkiyat kaydı oluşturuldu.")
      setFormData((prev) => ({ ...prev, quantity: "", customer_id: "" }))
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
        title="Yeni Sevkiyat Çıkışı"
        noPadding
      >
        <form onSubmit={onSubmit}>
          <div className="p-6 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-7">
            <div className="space-y-5">
              <SelectField
                label="Ürün"
                icon={<Box className="h-3.5 w-3.5" />}
                value={formData.product_id}
                onValueChange={(val) =>
                  setFormData((p) => ({ ...p, product_id: val }))
                }
                placeholder="Çıkışı yapılacak ürünü seçin..."
                items={productItems}
              />

              <SelectField
                label="Alıcı / Müşteri"
                icon={<User className="h-3.5 w-3.5" />}
                value={formData.customer_id}
                onValueChange={(val) =>
                  setFormData((p) => ({ ...p, customer_id: val }))
                }
                placeholder="Müşteri seçin..."
                items={customerItems}
              />
            </div>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5 uppercase tracking-[0.08em]">
                  <Hash className="h-3.5 w-3.5" /> Adet
                </label>
                <Input
                  type="number"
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
                  <CalendarIcon className="h-3.5 w-3.5" /> Sevkiyat Tarihi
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

          <div className="border-t border-border/70 bg-muted/35 px-6 sm:px-7 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-xs">
              {selectedProduct ? (
                <div
                  className={cn(
                    "inline-flex flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 font-medium",
                    exceedsStock
                      ? "border-destructive/30 bg-destructive/10 text-destructive"
                      : "border-primary/20 bg-primary/[0.07] text-primary"
                  )}
                >
                  {exceedsStock && <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
                  <span>
                    Mevcut Stok:{" "}
                    <strong className="font-mono tabular-nums">
                      {formatNumber(selectedProduct.stock_quantity)}
                    </strong>
                  </span>
                  {parsedQuantity > 0 && (
                    <>
                      <ArrowRight className="h-3.5 w-3.5" />
                      <span>
                        Çıkış Sonrası:{" "}
                        <strong className="font-mono tabular-nums">
                          {formatNumber(projectedStock)} Adet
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
              icon={<Send className="h-4 w-4" />}
              loading={loading}
              disabled={!isFormValid}
            >
              Sevkiyatı Tamamla
            </ActionButton>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
