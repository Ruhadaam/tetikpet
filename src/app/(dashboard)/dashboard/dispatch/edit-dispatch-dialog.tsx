"use client"

import { useMemo, useRef, useState } from "react"
import type {
  Customer,
  DispatchWithRelations,
  ProductOption,
} from "@/types"
import { updateDispatch } from "@/actions/data.actions"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ActionButton } from "@/components/custom/action-button"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import { Box, Building2, Pencil, Plus, Trash2 } from "lucide-react"
import { formatDateTR, formatNumber } from "@/lib/utils"
import { toast } from "sonner"

interface EditRow {
  id: string
  productId: string
  paket: string
  adet: string
}

function sanitizeNumeric(raw: string): string {
  return raw.replace(/\D/g, "")
}

function buildInitialRows(dispatch: DispatchWithRelations): EditRow[] {
  if (dispatch.items.length === 0) {
    return [{ id: "edit-row-1", productId: "", paket: "", adet: "" }]
  }
  return dispatch.items.map((item, idx) => ({
    id: item.id || `edit-row-${idx + 1}`,
    productId: item.product_id,
    paket: String(item.package_count),
    adet: String(item.units_per_package),
  }))
}

function EditDispatchDialogForm({
  dispatch,
  products,
  customers,
  onClose,
  onSuccess,
}: {
  dispatch: DispatchWithRelations
  products: ProductOption[]
  customers: Customer[]
  onClose: () => void
  onSuccess: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [customerId, setCustomerId] = useState(dispatch.customer_id)
  const [rows, setRows] = useState<EditRow[]>(() => buildInitialRows(dispatch))
  const nextRowRef = useRef(dispatch.items.length + 2)

  const customerOptions = useMemo<SearchableSelectOption[]>(
    () =>
      customers.map((c) => ({
        value: c.id,
        label: c.name,
        searchText: c.phone ?? "",
        sublabel: c.phone ? (
          <span className="font-mono">{c.phone}</span>
        ) : undefined,
      })),
    [customers]
  )

  const productOptions = useMemo<SearchableSelectOption[]>(
    () =>
      products.map((p) => {
        const hasSublabel = Boolean(
          p.category || p.stock_quantity !== undefined
        )
        return {
          value: p.id,
          label: p.name,
          searchText: p.category ?? "",
          sublabel: hasSublabel ? (
            <>
              {p.category && <span>{p.category}</span>}
              {p.stock_quantity !== undefined && (
                <>
                  {p.category && <span className="opacity-40">•</span>}
                  <span className="tabular-nums">
                    Stok: {formatNumber(p.stock_quantity)}
                  </span>
                </>
              )}
            </>
          ) : undefined,
        }
      }),
    [products]
  )

  function updateRow(id: string, patch: Partial<Omit<EditRow, "id">>) {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    )
  }

  function addRow() {
    const nextId = `edit-row-${nextRowRef.current++}`
    setRows((prev) => [
      ...prev,
      { id: nextId, productId: "", paket: "", adet: "" },
    ])
  }

  function removeRow(id: string) {
    setRows((prev) => {
      if (prev.length <= 1) {
        return prev.map((row) =>
          row.id === id ? { ...row, productId: "", paket: "", adet: "" } : row
        )
      }
      return prev.filter((row) => row.id !== id)
    })
  }

  const summary = useMemo(() => {
    let filledRows = 0
    let totalPackages = 0
    let totalUnits = 0
    let hasIncompleteRow = false
    const completeItems: {
      product_id: string
      package_count: number
      units_per_package: number
    }[] = []

    for (const row of rows) {
      const hasAny =
        row.productId !== "" || row.paket !== "" || row.adet !== ""
      if (!hasAny) continue

      filledRows += 1
      const pkg = Math.floor(Number(row.paket) || 0)
      const units = Math.floor(Number(row.adet) || 0)

      if (row.productId !== "" && pkg > 0 && units > 0) {
        completeItems.push({
          product_id: row.productId,
          package_count: pkg,
          units_per_package: units,
        })
        totalPackages += pkg
        totalUnits += pkg * units
      } else {
        hasIncompleteRow = true
        if (pkg > 0) {
          totalPackages += pkg
        }
      }
    }

    return {
      filledRows,
      completeItems,
      hasIncompleteRow,
      totalPackages,
      totalUnits,
    }
  }, [rows])

  const canSubmit =
    !loading &&
    customerId !== "" &&
    summary.completeItems.length > 0 &&
    !summary.hasIncompleteRow

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!customerId) {
      toast.error("Lütfen alıcı / müşteri seçin.")
      return
    }
    if (summary.hasIncompleteRow) {
      toast.error(
        "Lütfen doldurduğunuz tüm satırlarda ürün, paket ve adet bilgilerini tamamlayın."
      )
      return
    }
    if (summary.completeItems.length === 0) {
      toast.error("Lütfen en az bir sevkiyat satırı doldurun.")
      return
    }

    setLoading(true)
    try {
      await updateDispatch(dispatch.id, {
        customer_id: customerId,
        items: summary.completeItems,
      })
      toast.success("Sevkiyat kaydı güncellendi.")
      onClose()
      onSuccess()
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Sevkiyat kaydı güncellenemedi."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="p-4 sm:p-6 space-y-5 max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain">
        <DialogHeader className="text-left space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <Pencil className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-heading text-xl font-bold tracking-tight">
                Sevkiyatı Güncelle
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5 font-mono">
                {formatDateTR(dispatch.created_at)}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
            Alıcı / Müşteri
          </label>
          <SearchableSelect
            value={customerId}
            onValueChange={setCustomerId}
            options={customerOptions}
            placeholder="Alıcı / Müşteri seçin..."
            searchPlaceholder="Müşteri adı veya telefon ara..."
            emptyText="Müşteri bulunamadı"
            leadingIcon={<Building2 className="h-4 w-4" />}
            disabled={loading}
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
              Ürün Satırları
            </label>
            <ActionButton
              variant="secondary"
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={addRow}
              disabled={loading}
            >
              Satır Ekle
            </ActionButton>
          </div>

          <div className="space-y-2.5">
            {rows.map((row, index) => {
              const rowHasAny =
                row.productId !== "" || row.paket !== "" || row.adet !== ""
              const isRemoveDisabled =
                loading || (rows.length === 1 && !rowHasAny)

              return (
                <div
                  key={row.id}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-xl border border-border/80 bg-muted/25 p-2.5"
                >
                  <div className="flex-1 min-w-0">
                    <SearchableSelect
                      value={row.productId}
                      onValueChange={(val) =>
                        updateRow(row.id, { productId: val })
                      }
                      options={productOptions}
                      placeholder="Ürün seçin..."
                      searchPlaceholder="Ürün ara..."
                      emptyText="Ürün bulunamadı"
                      leadingIcon={<Box className="h-4 w-4" />}
                      triggerClassName="h-10"
                      disabled={loading}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 sm:w-24 sm:flex-none">
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={row.paket}
                        onChange={(e) =>
                          updateRow(row.id, {
                            paket: sanitizeNumeric(e.target.value),
                          })
                        }
                        placeholder="Paket"
                        aria-label={`Satır ${index + 1} paket`}
                        disabled={loading}
                        className="h-10 bg-background border border-input rounded-lg px-2.5 text-center font-mono text-sm font-bold tabular-nums shadow-none"
                      />
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">
                      ×
                    </span>
                    <div className="flex-1 sm:w-24 sm:flex-none">
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={row.adet}
                        onChange={(e) =>
                          updateRow(row.id, {
                            adet: sanitizeNumeric(e.target.value),
                          })
                        }
                        placeholder="Adet"
                        aria-label={`Satır ${index + 1} adet`}
                        disabled={loading}
                        className="h-10 bg-background border border-input rounded-lg px-2.5 text-center font-mono text-sm font-bold tabular-nums shadow-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      disabled={isRemoveDisabled}
                      aria-label={`Satır ${index + 1} sil`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-xl border border-primary/20 bg-primary/[0.05] px-4 py-2.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>
            Dolu Satır:{" "}
            <strong className="font-mono text-foreground tabular-nums">
              {formatNumber(summary.filledRows)}
            </strong>
          </span>
          <span className="text-border">•</span>
          <span>
            Toplam Paket:{" "}
            <strong className="font-mono text-foreground tabular-nums">
              {formatNumber(summary.totalPackages)}
            </strong>
          </span>
          <span className="text-border">•</span>
          <span>
            Toplam Adet:{" "}
            <strong className="font-mono text-foreground tabular-nums">
              {formatNumber(summary.totalUnits)}
            </strong>
          </span>
        </div>
      </div>

      <DialogFooter className="bg-muted/35 border-t border-border/70 px-4 sm:px-6 py-3.5 sm:py-4 gap-2.5">
        <ActionButton
          variant="ghost"
          onClick={onClose}
          disabled={loading}
          className="w-full sm:w-auto"
        >
          İptal
        </ActionButton>
        <ActionButton
          type="submit"
          loading={loading}
          disabled={!canSubmit}
          className="w-full sm:w-auto"
        >
          Güncellemeyi Kaydet
        </ActionButton>
      </DialogFooter>
    </form>
  )
}

export function EditDispatchDialog({
  dispatch,
  products,
  customers,
  open,
  onOpenChange,
  onSuccess,
}: {
  dispatch: DispatchWithRelations | null
  products: ProductOption[]
  customers: Customer[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[660px] p-0 overflow-hidden gap-0">
        {dispatch && (
          <EditDispatchDialogForm
            key={dispatch.id}
            dispatch={dispatch}
            products={products}
            customers={customers}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
