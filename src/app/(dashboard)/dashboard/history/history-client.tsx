"use client"

import { useMemo, useState } from "react"
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableEmpty,
  DataTableHead,
  DataTableHeadCell,
  DataTableMobileEmpty,
  DataTablePagination,
  DataTableRow,
  DataTableSortableHeadCell,
} from "@/components/custom/data-table"
import { SearchInput } from "@/components/custom/search-input"
import { StatusBadge } from "@/components/custom/status-badge"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import { useTableQuery } from "@/hooks/use-table-query"
import { EditProductionDialog } from "../production/edit-production-dialog"
import {
  Activity,
  Calendar,
  Clock,
  Factory,
  Layers,
  PackagePlus,
  Pencil,
} from "lucide-react"
import { formatDateTR, formatNumber, formatTimeTR } from "@/lib/utils"
import type {
  MachineOption,
  PaginatedResponse,
  ProductOption,
  ProductionWithRelations,
} from "@/types"

const TYPE_OPTIONS: SearchableSelectOption[] = [
  { value: "ALL", label: "Tüm Türler" },
  { value: "production", label: "Üretim" },
  { value: "stock_in", label: "Stok Girişi" },
]

export function HistoryClient({
  initialData,
  products,
  machines,
}: {
  initialData: PaginatedResponse<ProductionWithRelations>
  products: ProductOption[]
  machines: MachineOption[]
}) {
  const [editingEntry, setEditingEntry] =
    useState<ProductionWithRelations | null>(null)

  const {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
    loading,
    search,
    setSearch,
    filters,
    setFilter,
    sortBy,
    sortDir,
    toggleSort,
    setPage,
    setPageSize,
    refetch,
    hasActiveFilters,
  } = useTableQuery({
    endpoint: "/api/history",
    initialData,
    initialFilters: { type: "ALL", machineId: "ALL" },
    defaultSortBy: "created_at",
    defaultSortDir: "desc",
  })

  const machineOptions = useMemo<SearchableSelectOption[]>(
    () => [
      { value: "ALL", label: "Tüm Makineler" },
      ...machines.map((m) => ({ value: m.id, label: m.name })),
    ],
    [machines]
  )

  return (
    <>
      <DataTable
        title="Üretim Hareketleri"
        loading={loading}
        badge={
          <StatusBadge variant="cobalt" mono>
            {formatNumber(totalCount)} kayıt
          </StatusBadge>
        }
        toolbar={
          <>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Ürün veya makine ara..."
              className="sm:w-56"
            />

            <div className="grid grid-cols-2 sm:contents gap-2">
              <div className="w-full sm:w-40">
                <SearchableSelect
                  size="toolbar"
                  value={filters.type}
                  onValueChange={(val) => setFilter("type", val)}
                  options={TYPE_OPTIONS}
                  placeholder="Tüm Türler"
                  searchPlaceholder="Tür ara..."
                  leadingIcon={<Layers className="h-4 w-4" />}
                />
              </div>

              <div className="w-full sm:w-48">
                <SearchableSelect
                  size="toolbar"
                  value={filters.machineId}
                  onValueChange={(val) => setFilter("machineId", val)}
                  options={machineOptions}
                  placeholder="Tüm Makineler"
                  searchPlaceholder="Makine ara..."
                  leadingIcon={<Factory className="h-4 w-4" />}
                />
              </div>
            </div>
          </>
        }
        footer={
          <DataTablePagination
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            totalPages={totalPages}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            loading={loading}
          />
        }
        mobileContent={
          items.length > 0 ? (
            items.map((p) => {
              const isStockIn = p.type === "stock_in"
              return (
                <div key={p.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-semibold text-sm text-foreground break-words">
                        {p.products?.name || "Bilinmeyen Ürün"}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          variant={isStockIn ? "emerald" : "cobalt"}
                          icon={
                            isStockIn ? (
                              <PackagePlus className="h-3 w-3" />
                            ) : (
                              <Factory className="h-3 w-3" />
                            )
                          }
                        >
                          {isStockIn ? "Stok Girişi" : "Üretim"}
                        </StatusBadge>
                        <StatusBadge variant={isStockIn ? "emerald" : "cobalt"} mono>
                          +{formatNumber(p.quantity)}
                        </StatusBadge>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingEntry(p)}
                      aria-label="Düzenle"
                      title="Düzenle"
                      className="btn-motion inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Calendar className="h-3 w-3" />
                      {formatDateTR(p.created_at)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Clock className="h-3 w-3" />
                      {formatTimeTR(p.created_at)}
                    </span>
                    <span className="opacity-40">•</span>
                    <span className="font-medium truncate">
                      {isStockIn ? "Dış Alım" : p.machines?.name || "Bilinmeyen Makine"}
                    </span>
                  </div>
                </div>
              )
            })
          ) : (
            <DataTableMobileEmpty
              icon={<Activity className="h-5 w-5" />}
              title={
                hasActiveFilters
                  ? "Eşleşen kayıt bulunamadı"
                  : "Henüz üretim kaydı bulunmuyor"
              }
            />
          )
        }
      >
        <DataTableHead>
          <DataTableSortableHeadCell
            sortKey="created_at"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
          >
            Tarih & Saat
          </DataTableSortableHeadCell>
          <DataTableSortableHeadCell
            sortKey="type"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
          >
            Tür
          </DataTableSortableHeadCell>
          <DataTableHeadCell>Üretilen Ürün</DataTableHeadCell>
          <DataTableHeadCell>Kaynak / Makine</DataTableHeadCell>
          <DataTableSortableHeadCell
            sortKey="quantity"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
            align="center"
          >
            Miktar
          </DataTableSortableHeadCell>
          <DataTableHeadCell align="right">Durum</DataTableHeadCell>
          <DataTableHeadCell align="right">İşlemler</DataTableHeadCell>
        </DataTableHead>
        <DataTableBody>
          {items.length > 0 ? (
            items.map((p) => {
              const isStockIn = p.type === "stock_in"
              return (
                <DataTableRow key={p.id}>
                  <DataTableCell>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5 font-medium text-xs text-foreground">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        <span className="font-mono">{formatDateTR(p.created_at)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1 font-mono">
                        <Clock className="h-3 w-3" />
                        {formatTimeTR(p.created_at)}
                      </div>
                    </div>
                  </DataTableCell>
                  <DataTableCell>
                    <StatusBadge
                      variant={isStockIn ? "emerald" : "cobalt"}
                      icon={
                        isStockIn ? (
                          <PackagePlus className="h-3 w-3" />
                        ) : (
                          <Factory className="h-3 w-3" />
                        )
                      }
                    >
                      {isStockIn ? "Stok Girişi" : "Üretim"}
                    </StatusBadge>
                  </DataTableCell>
                  <DataTableCell>
                    <span className="font-semibold text-sm text-foreground">
                      {p.products?.name || "Bilinmeyen Ürün"}
                    </span>
                  </DataTableCell>
                  <DataTableCell>
                    <span className="text-sm font-medium text-muted-foreground">
                      {isStockIn ? "Dış Alım" : p.machines?.name || "Bilinmeyen Makine"}
                    </span>
                  </DataTableCell>
                  <DataTableCell align="center">
                    <StatusBadge variant={isStockIn ? "emerald" : "cobalt"} mono>
                      +{formatNumber(p.quantity)}
                    </StatusBadge>
                  </DataTableCell>
                  <DataTableCell align="right">
                    <StatusBadge variant="emerald" dot>
                      Tamamlandı
                    </StatusBadge>
                  </DataTableCell>
                  <DataTableCell align="right">
                    <button
                      type="button"
                      onClick={() => setEditingEntry(p)}
                      aria-label="Düzenle"
                      title="Düzenle"
                      className="btn-motion inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </DataTableCell>
                </DataTableRow>
              )
            })
          ) : (
            <DataTableEmpty
              colSpan={7}
              icon={<Activity className="h-5 w-5" />}
              title={
                hasActiveFilters
                  ? "Eşleşen kayıt bulunamadı"
                  : "Henüz üretim kaydı bulunmuyor"
              }
            />
          )}
        </DataTableBody>
      </DataTable>

      <EditProductionDialog
        entry={editingEntry}
        products={products}
        machines={machines}
        open={Boolean(editingEntry)}
        onOpenChange={(next) => {
          if (!next) setEditingEntry(null)
        }}
        onSuccess={() => void refetch()}
      />
    </>
  )
}
