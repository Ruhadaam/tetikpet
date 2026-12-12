"use client"

import { useMemo, useState } from "react"
import { updateProduction } from "@/actions/data.actions"
import { dispatchTableRefresh } from "@/hooks/use-table-query"
import { ActionButton } from "@/components/custom/action-button"
import { SelectField } from "@/components/shared/select-field"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { tr } from "date-fns/locale"
import {
  Box,
  Calendar as CalendarIcon,
  Factory,
  Hash,
  PackagePlus,
  Pencil,
} from "lucide-react"
import { toast } from "sonner"
import type {
  MachineOption,
  ProductOption,
  ProductionEntryType,
  ProductionWithRelations,
} from "@/types"

function mergeDatePreservingTime(pickedDate: Date, originalIso: string): string {
  const original = new Date(originalIso)
  const merged = new Date(pickedDate)
  merged.setHours(
    original.getHours(),
    original.getMinutes(),
    original.getSeconds(),
    original.getMilliseconds()
  )
  return merged.toISOString()
}

function EditProductionDialogForm({
  entry,
  products,
  machines,
  onClose,
  onSuccess,
}: {
  entry: ProductionWithRelations
  products: ProductOption[]
  machines: MachineOption[]
  onClose: () => void
  onSuccess?: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [entryType, setEntryType] = useState<ProductionEntryType>(
    entry.type ?? "production"
  )
  const [productId, setProductId] = useState(entry.product_id)
  const [machineId, setMachineId] = useState(entry.machine_id ?? "")
  const [quantity, setQuantity] = useState(String(entry.quantity))
  const [date, setDate] = useState<Date>(() => new Date(entry.created_at))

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

  const isProduction = entryType === "production"
  const parsedQuantity = Math.max(0, Math.floor(Number(quantity) || 0))
  const isFormValid =
    productId !== "" &&
    (!isProduction || machineId !== "") &&
    parsedQuantity > 0 &&
    Boolean(date)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isFormValid) return

    setLoading(true)
    try {
      const originalDate = new Date(entry.created_at)
      const dateChanged =
        originalDate.toDateString() !== date.toDateString()
      const nextCreatedAt = dateChanged
        ? mergeDatePreservingTime(date, entry.created_at)
        : undefined

      await updateProduction(entry.id, {
        type: entryType,
        product_id: productId,
        machine_id: isProduction ? machineId : null,
        quantity: parsedQuantity,
        ...(nextCreatedAt ? { created_at: nextCreatedAt } : {}),
      })

      toast.success("Kayıt güncellendi.")
      onClose()
      dispatchTableRefresh()
      onSuccess?.()
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Kayıt güncellenemedi."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="p-5 sm:p-7 space-y-5 max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain">
        <DialogHeader className="text-left space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <Pencil className="h-5 w-5" />
            </div>
            <DialogTitle className="font-heading text-xl font-bold tracking-tight">
              {isProduction ? "Üretim Kaydını Düzenle" : "Stok Girişini Düzenle"}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="inline-flex w-full rounded-xl border border-border/80 bg-muted/40 p-1 gap-1">
          <button
            type="button"
            onClick={() => setEntryType("production")}
            className={cn(
              "btn-motion flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer",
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
              "btn-motion flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer",
              !isProduction
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <PackagePlus className="h-3.5 w-3.5" />
            Stok Girişi
          </button>
        </div>

        <div className="space-y-4">
          <SelectField
            label="Ürün"
            icon={<Box className="h-3.5 w-3.5" />}
            value={productId}
            onValueChange={setProductId}
            placeholder="Ürün seçin..."
            searchPlaceholder="Ürün ara..."
            items={productItems}
          />

          {isProduction && (
            <SelectField
              label="Makine"
              icon={<Factory className="h-3.5 w-3.5" />}
              value={machineId}
              onValueChange={setMachineId}
              placeholder="Makine seçin..."
              searchPlaceholder="Makine ara..."
              items={machineItems}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5 uppercase tracking-[0.08em]">
                <Hash className="h-3.5 w-3.5" /> Adet
              </label>
              <Input
                type="number"
                inputMode="numeric"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5 text-base font-bold font-mono tabular-nums shadow-none"
                required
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
                    className="h-11 w-full justify-start text-left font-medium shadow-none border-input bg-background hover:border-primary/40 hover:bg-background hover:text-foreground"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span suppressHydrationWarning>
                      {format(date, "PPP", { locale: tr })}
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
      </div>

      <DialogFooter className="bg-muted/35 border-t border-border/70 px-5 sm:px-7 py-3.5 sm:py-4 gap-2.5">
        <ActionButton
          variant="ghost"
          onClick={onClose}
          className="w-full sm:w-auto"
        >
          İptal
        </ActionButton>
        <ActionButton
          type="submit"
          loading={loading}
          disabled={!isFormValid}
          className="w-full sm:w-auto"
        >
          Değişiklikleri Kaydet
        </ActionButton>
      </DialogFooter>
    </form>
  )
}

export function EditProductionDialog({
  entry,
  products,
  machines,
  open,
  onOpenChange,
  onSuccess,
}: {
  entry: ProductionWithRelations | null
  products: ProductOption[]
  machines: MachineOption[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden">
        {open && entry && (
          <EditProductionDialogForm
            key={entry.id}
            entry={entry}
            products={products}
            machines={machines}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
