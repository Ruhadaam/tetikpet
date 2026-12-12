"use client"

import { useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import type { Customer, ProductOption } from "@/types"
import { createDispatch } from "@/actions/data.actions"
import { dispatchTableRefresh } from "@/hooks/use-table-query"
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeadCell,
  DataTableRow,
} from "@/components/custom/data-table"
import { StatusBadge } from "@/components/custom/status-badge"
import { ActionButton } from "@/components/custom/action-button"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import { Input } from "@/components/ui/input"
import { Box, Building2, Plus, RotateCcw, Save, Trash2 } from "lucide-react"
import { cn, formatNumber } from "@/lib/utils"
import { toast } from "sonner"

interface DispatchSheetRow {
  id: string
  productId: string
  paket: string
  adet: string
}

function createInitialRows(): DispatchSheetRow[] {
  return [
    { id: "row-1", productId: "", paket: "", adet: "" },
    { id: "row-2", productId: "", paket: "", adet: "" },
    { id: "row-3", productId: "", paket: "", adet: "" },
    { id: "row-4", productId: "", paket: "", adet: "" },
    { id: "row-5", productId: "", paket: "", adet: "" },
  ]
}

function sanitizeNumeric(raw: string): string {
  return raw.replace(/\D/g, "")
}

export function DispatchForm({
  products,
  customers,
}: {
  products: ProductOption[]
  customers: Customer[]
}) {
  const router = useRouter()
  const [customerId, setCustomerId] = useState("")
  const [rows, setRows] = useState<DispatchSheetRow[]>(createInitialRows)
  const [loading, setLoading] = useState(false)
  const nextRowNumberRef = useRef(6)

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

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === customerId) ?? null,
    [customers, customerId]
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

  function updateRow(
    id: string,
    patch: Partial<Omit<DispatchSheetRow, "id">>
  ) {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    )
  }

  function addRow() {
    const nextId = `row-${nextRowNumberRef.current++}`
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

  function clearAll() {
    nextRowNumberRef.current = 6
    setCustomerId("")
    setRows(createInitialRows())
  }

  const hasAnyInput =
    customerId !== "" ||
    rows.some(
      (row) => row.productId !== "" || row.paket !== "" || row.adet !== ""
    )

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

  async function handleSubmit() {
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
      await createDispatch({
        customer_id: customerId,
        items: summary.completeItems,
      })
      toast.success("Sevkiyat kaydı oluşturuldu.")
      clearAll()
      dispatchTableRefresh()
      router.refresh()
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Sevkiyat kaydı oluşturulamadı."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <DataTable
      title="Sevkiyat Listesi"
      loading={loading}
      badge={
        <>
          <StatusBadge variant="cobalt" mono>
            {formatNumber(summary.filledRows)} / {formatNumber(rows.length)} satır
          </StatusBadge>
          {selectedCustomer && (
            <StatusBadge
              variant="cyan"
              icon={<Building2 className="h-3 w-3" />}
            >
              {selectedCustomer.name}
            </StatusBadge>
          )}
        </>
      }
      toolbar={
        <>
          <div className="w-full sm:w-64">
            <SearchableSelect
              size="toolbar"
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
          <div className="grid grid-cols-2 sm:contents gap-2">
            <ActionButton
              variant="ghost"
              size="sm"
              icon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={clearAll}
              disabled={!hasAnyInput || loading}
              className="w-full sm:w-auto"
            >
              Temizle
            </ActionButton>
            <ActionButton
              variant="secondary"
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={addRow}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Satır Ekle
            </ActionButton>
          </div>
        </>
      }
      footer={
        <>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full sm:w-auto">
            <ActionButton
              variant="secondary"
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={addRow}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Satır Ekle
            </ActionButton>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {selectedCustomer && (
                <>
                  <span>
                    Alıcı:{" "}
                    <strong className="text-foreground">
                      {selectedCustomer.name}
                    </strong>
                  </span>
                  <span className="text-border">•</span>
                </>
              )}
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

          <ActionButton
            variant="primary"
            size="md"
            icon={<Save className="h-4 w-4" />}
            loading={loading}
            disabled={!canSubmit}
            onClick={handleSubmit}
            className="w-full sm:w-auto"
          >
            Kayıt Oluştur
          </ActionButton>
        </>
      }
      mobileContent={rows.map((row, index) => {
        const rowHasAnyValue =
          row.productId !== "" || row.paket !== "" || row.adet !== ""
        const isRemoveDisabled = loading || (rows.length === 1 && !rowHasAnyValue)
        const pkg = Math.floor(Number(row.paket) || 0)
        const units = Math.floor(Number(row.adet) || 0)
        const rowTotal = pkg > 0 && units > 0 ? pkg * units : 0

        return (
          <div key={row.id} className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Satır {index + 1}
                </span>
                {rowTotal > 0 && (
                  <StatusBadge variant="cobalt" mono>
                    {formatNumber(rowTotal)} Adet
                  </StatusBadge>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeRow(row.id)}
                disabled={isRemoveDisabled}
                aria-label={`Satır ${index + 1} sil`}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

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
              disabled={loading}
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Paket
                </label>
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
                  placeholder="0"
                  aria-label={`Satır ${index + 1} paket`}
                  disabled={loading}
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3 text-center font-mono text-sm font-bold tabular-nums shadow-none"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Adet
                </label>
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
                  placeholder="0"
                  aria-label={`Satır ${index + 1} adet`}
                  disabled={loading}
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3 text-center font-mono text-sm font-bold tabular-nums shadow-none"
                />
              </div>
            </div>
          </div>
        )
      })}
    >
      <DataTableHead>
        <DataTableHeadCell>PET ADI</DataTableHeadCell>
        <DataTableHeadCell align="center" className="w-36 sm:w-44">
          PAKET
        </DataTableHeadCell>
        <DataTableHeadCell align="center" className="w-36 sm:w-44">
          ADET
        </DataTableHeadCell>
        <DataTableHeadCell align="right" className="w-20">
          İşlem
        </DataTableHeadCell>
      </DataTableHead>
      <DataTableBody animated={false}>
        {rows.map((row, index) => {
          const rowHasAnyValue =
            row.productId !== "" || row.paket !== "" || row.adet !== ""
          const isRemoveDisabled = loading || (rows.length === 1 && !rowHasAnyValue)

          return (
            <DataTableRow key={row.id}>
              <DataTableCell className="py-3 min-w-[260px] whitespace-normal">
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
                  disabled={loading}
                />
              </DataTableCell>
              <DataTableCell align="center" className="py-3">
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
                  placeholder="0"
                  aria-label={`Satır ${index + 1} paket`}
                  disabled={loading}
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5 text-center font-mono text-sm font-bold tabular-nums shadow-none"
                />
              </DataTableCell>
              <DataTableCell align="center" className="py-3">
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
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && index === rows.length - 1) {
                      e.preventDefault()
                      addRow()
                    }
                  }}
                  placeholder="0"
                  aria-label={`Satır ${index + 1} adet`}
                  disabled={loading}
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5 text-center font-mono text-sm font-bold tabular-nums shadow-none"
                />
              </DataTableCell>
              <DataTableCell align="right" className="py-3">
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  disabled={isRemoveDisabled}
                  aria-label={`Satır ${index + 1} sil`}
                  className={cn(
                    "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                  )}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </DataTableCell>
            </DataTableRow>
          )
        })}
      </DataTableBody>
    </DataTable>
  )
}
