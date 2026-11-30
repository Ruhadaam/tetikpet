"use client"

import { useMemo, useState } from "react"
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableEmpty,
  DataTableHead,
  DataTableHeadCell,
  DataTablePagination,
  DataTableRow,
  DataTableSortableHeadCell,
} from "@/components/custom/data-table"
import { ActionButton } from "@/components/custom/action-button"
import { SearchInput } from "@/components/custom/search-input"
import { StatusBadge } from "@/components/custom/status-badge"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import { useTableQuery } from "@/hooks/use-table-query"
import { EditProductionDialog } from "./edit-production-dialog"
import {
  Clock,
  Factory,
  History,
  Layers,
  PackagePlus,
  Pencil,
  Printer,
} from "lucide-react"
import { formatNumber, formatTimeTR } from "@/lib/utils"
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

export function TodayProductionsClient({
  initialData,
  products,
  machines,
}: {
  initialData: PaginatedResponse<ProductionWithRelations, { totalQuantity: number }>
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
    meta,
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
    endpoint: "/api/production/today",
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

  function handleOpenReport() {
    const params = new URLSearchParams()
    params.set("sortBy", sortBy)
    params.set("sortDir", sortDir)
    if (search.trim() !== "") {
      params.set("search", search.trim())
    }
    if (filters.type && filters.type !== "ALL") {
      params.set("type", filters.type)
    }
    if (filters.machineId && filters.machineId !== "ALL") {
      params.set("machineId", filters.machineId)
    }
    window.open(
      `/print/production/today?${params.toString()}`,
      "_blank",
      "noopener,noreferrer"
    )
  }

  const totalQuantity = meta?.totalQuantity ?? 0

  return (
    <>
      <DataTable
        title="Bugünün Kayıtları"
        loading={loading}
        badge={
          <StatusBadge variant="emerald" mono>
            Toplam: {formatNumber(totalQuantity)} Adet
          </StatusBadge>
        }
        toolbar={
          <>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Ürün veya makine ara..."
              className="sm:w-52"
            />

            <div className="w-full sm:w-36">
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

            <div className="w-full sm:w-44">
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

            <ActionButton
              variant="secondary"
              size="md"
              icon={<Printer className="h-4 w-4" />}
              onClick={handleOpenReport}
              disabled={totalCount === 0}
            >
              Raporla
            </ActionButton>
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
      >
        <DataTableHead>
          <DataTableSortableHeadCell
            sortKey="created_at"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
          >
            Saat
          </DataTableSortableHeadCell>
          <DataTableSortableHeadCell
            sortKey="type"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
          >
            Tür
          </DataTableSortableHeadCell>
          <DataTableHeadCell>Ürün</DataTableHeadCell>
          <DataTableHeadCell>Kaynak / Makine</DataTableHeadCell>
          <DataTableSortableHeadCell
            sortKey="quantity"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
            align="center"
          >
            Adet
          </DataTableSortableHeadCell>
          <DataTableHeadCell align="right">İşlemler</DataTableHeadCell>
        </DataTableHead>
        <DataTableBody>
          {items.length > 0 ? (
            items.map((p) => {
              const isStockIn = p.type === "stock_in"
              return (
                <DataTableRow key={p.id}>
                  <DataTableCell>
                    <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTimeTR(p.created_at)}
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
                      {p.products?.name || "---"}
                    </span>
                  </DataTableCell>
                  <DataTableCell>
                    <span className="text-sm font-medium text-muted-foreground">
                      {isStockIn ? "Dış Alım" : p.machines?.name || "---"}
                    </span>
                  </DataTableCell>
                  <DataTableCell align="center">
                    <StatusBadge variant={isStockIn ? "emerald" : "cobalt"} mono>
                      +{formatNumber(p.quantity)}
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
              colSpan={6}
              icon={<History className="h-5 w-5" />}
              title={
                hasActiveFilters
                  ? "Eşleşen kayıt bulunamadı"
                  : "Bugün henüz kayıt girişi yapılmadı"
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
