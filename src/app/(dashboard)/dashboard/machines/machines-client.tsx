"use client"

import { Cpu } from "lucide-react"
import { MachineActions } from "./machine-actions"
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
import { useTableQuery } from "@/hooks/use-table-query"
import { formatDateTR, formatNumber } from "@/lib/utils"
import type { Machine, PaginatedResponse } from "@/types"

export function MachinesClient({
  initialData,
}: {
  initialData: PaginatedResponse<Machine>
}) {
  const {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
    loading,
    search,
    setSearch,
    sortBy,
    sortDir,
    toggleSort,
    setPage,
    setPageSize,
    hasActiveFilters,
  } = useTableQuery({
    endpoint: "/api/machines",
    initialData,
    initialFilters: {},
    defaultSortBy: "name",
    defaultSortDir: "asc",
  })

  return (
    <DataTable
      title="Aktif Makineler"
      loading={loading}
      badge={
        <StatusBadge variant="cobalt" mono>
          {formatNumber(totalCount)} makine
        </StatusBadge>
      }
      toolbar={
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Makine adı ara..."
          className="sm:w-64"
        />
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
          items.map((machine) => (
            <div
              key={machine.id}
              className="p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold text-sm text-foreground break-words">
                  {machine.name}
                </p>
                <p className="text-xs font-mono text-muted-foreground">
                  Kayıt: {formatDateTR(machine.created_at)}
                </p>
              </div>
              <div className="shrink-0">
                <MachineActions machine={machine} />
              </div>
            </div>
          ))
        ) : (
          <DataTableMobileEmpty
            icon={<Cpu className="h-5 w-5" />}
            title={
              hasActiveFilters
                ? "Eşleşen makine bulunamadı"
                : "Sisteme henüz makine tanımlanmamış"
            }
          />
        )
      }
    >
      <DataTableHead>
        <DataTableSortableHeadCell
          sortKey="name"
          currentSortBy={sortBy}
          currentSortDir={sortDir}
          onSort={toggleSort}
        >
          Makine Adı
        </DataTableSortableHeadCell>
        <DataTableSortableHeadCell
          sortKey="created_at"
          currentSortBy={sortBy}
          currentSortDir={sortDir}
          onSort={toggleSort}
        >
          Kayıt Tarihi
        </DataTableSortableHeadCell>
        <DataTableHeadCell align="right">İşlemler</DataTableHeadCell>
      </DataTableHead>
      <DataTableBody>
        {items.length > 0 ? (
          items.map((machine) => (
            <DataTableRow key={machine.id}>
              <DataTableCell>
                <span className="font-semibold text-sm text-foreground">
                  {machine.name}
                </span>
              </DataTableCell>
              <DataTableCell>
                <span className="text-xs font-mono text-muted-foreground">
                  {formatDateTR(machine.created_at)}
                </span>
              </DataTableCell>
              <DataTableCell align="right">
                <MachineActions machine={machine} />
              </DataTableCell>
            </DataTableRow>
          ))
        ) : (
          <DataTableEmpty
            colSpan={3}
            icon={<Cpu className="h-5 w-5" />}
            title={
              hasActiveFilters
                ? "Eşleşen makine bulunamadı"
                : "Sisteme henüz makine tanımlanmamış"
            }
          />
        )}
      </DataTableBody>
    </DataTable>
  )
}
