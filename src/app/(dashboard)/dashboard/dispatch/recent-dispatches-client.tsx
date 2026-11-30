"use client"

import { useMemo } from "react"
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
import { SearchInput } from "@/components/custom/search-input"
import { StatusBadge } from "@/components/custom/status-badge"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import { useTableQuery } from "@/hooks/use-table-query"
import { Clock, History, PackageMinus, User, Users } from "lucide-react"
import { formatDateTR, formatNumber } from "@/lib/utils"
import type {
  CustomerOption,
  DispatchWithRelations,
  PaginatedResponse,
} from "@/types"

export function RecentDispatchesClient({
  initialData,
  customers,
}: {
  initialData: PaginatedResponse<DispatchWithRelations, { todayTotal: number }>
  customers: CustomerOption[]
}) {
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
    hasActiveFilters,
  } = useTableQuery({
    endpoint: "/api/dispatch/recent",
    initialData,
    initialFilters: { customerId: "ALL" },
    defaultSortBy: "created_at",
    defaultSortDir: "desc",
  })

  const customerOptions = useMemo<SearchableSelectOption[]>(
    () => [
      { value: "ALL", label: "Tüm Müşteriler" },
      ...customers.map((c) => ({ value: c.id, label: c.name })),
    ],
    [customers]
  )

  const todayTotal = meta?.todayTotal ?? 0

  return (
    <DataTable
      title="Son Sevkiyat Kayıtları"
      loading={loading}
      badge={
        <StatusBadge variant="danger" mono>
          Bugün Çıkan: {formatNumber(todayTotal)} Adet
        </StatusBadge>
      }
      toolbar={
        <>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Ürün veya müşteri ara..."
            className="sm:w-56"
          />

          <div className="w-full sm:w-52">
            <SearchableSelect
              size="toolbar"
              value={filters.customerId}
              onValueChange={(val) => setFilter("customerId", val)}
              options={customerOptions}
              placeholder="Tüm Müşteriler"
              searchPlaceholder="Müşteri ara..."
              leadingIcon={<Users className="h-4 w-4" />}
            />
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
    >
      <DataTableHead>
        <DataTableSortableHeadCell
          sortKey="created_at"
          currentSortBy={sortBy}
          currentSortDir={sortDir}
          onSort={toggleSort}
        >
          Tarih
        </DataTableSortableHeadCell>
        <DataTableHeadCell>Ürün</DataTableHeadCell>
        <DataTableHeadCell>Alıcı / Müşteri</DataTableHeadCell>
        <DataTableSortableHeadCell
          sortKey="quantity"
          currentSortBy={sortBy}
          currentSortDir={sortDir}
          onSort={toggleSort}
          align="center"
        >
          Adet
        </DataTableSortableHeadCell>
      </DataTableHead>
      <DataTableBody>
        {items.length > 0 ? (
          items.map((d) => (
            <DataTableRow key={d.id}>
              <DataTableCell>
                <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDateTR(d.created_at)}
                </div>
              </DataTableCell>
              <DataTableCell>
                <span className="font-semibold text-sm text-foreground">
                  {d.products?.name || "---"}
                </span>
              </DataTableCell>
              <DataTableCell>
                <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                  <User className="h-3.5 w-3.5 shrink-0" />
                  {d.customers?.name || "Silinmiş Müşteri"}
                </div>
              </DataTableCell>
              <DataTableCell align="center">
                <StatusBadge
                  variant="danger"
                  mono
                  icon={<PackageMinus className="h-3.5 w-3.5" />}
                >
                  -{formatNumber(d.quantity)}
                </StatusBadge>
              </DataTableCell>
            </DataTableRow>
          ))
        ) : (
          <DataTableEmpty
            colSpan={4}
            icon={<History className="h-5 w-5" />}
            title={
              hasActiveFilters
                ? "Eşleşen sevkiyat kaydı bulunamadı"
                : "Henüz sevkiyat kaydı bulunmuyor"
            }
          />
        )}
      </DataTableBody>
    </DataTable>
  )
}
