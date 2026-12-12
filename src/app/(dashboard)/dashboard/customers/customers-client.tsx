"use client"

import { CustomerActions } from "./customer-actions"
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
import { formatNumber } from "@/lib/utils"
import { Building2, Phone } from "lucide-react"
import type { Customer, PaginatedResponse } from "@/types"

const PHONE_FILTER_OPTIONS: SearchableSelectOption[] = [
  { value: "ALL", label: "Tümü" },
  { value: "YES", label: "Telefonlu" },
  { value: "NO", label: "Telefonsuz" },
]

export function CustomersClient({
  initialData,
}: {
  initialData: PaginatedResponse<Customer>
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
    filters,
    setFilter,
    sortBy,
    sortDir,
    toggleSort,
    setPage,
    setPageSize,
    hasActiveFilters,
  } = useTableQuery({
    endpoint: "/api/customers",
    initialData,
    initialFilters: { hasPhone: "ALL" },
    defaultSortBy: "name",
    defaultSortDir: "asc",
  })

  return (
    <DataTable
      title="Kayıtlı Müşteriler"
      loading={loading}
      badge={
        <StatusBadge variant="cobalt" mono>
          {formatNumber(totalCount)} müşteri
        </StatusBadge>
      }
      toolbar={
        <>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Müşteri adı veya telefon ara..."
            className="sm:w-64"
          />

          <div className="w-full sm:w-44">
            <SearchableSelect
              size="toolbar"
              value={filters.hasPhone}
              onValueChange={(val) => setFilter("hasPhone", val)}
              options={PHONE_FILTER_OPTIONS}
              placeholder="Tümü"
              searchPlaceholder="Filtre ara..."
              leadingIcon={<Phone className="h-4 w-4" />}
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
      mobileContent={
        items.length > 0 ? (
          items.map((customer) => (
            <div
              key={customer.id}
              className="p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold text-sm text-foreground break-words">
                  {customer.name}
                </p>
                {customer.phone ? (
                  <a
                    href={`tel:${customer.phone}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-primary hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    {customer.phone}
                  </a>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    Belirtilmemiş
                  </div>
                )}
              </div>
              <div className="shrink-0">
                <CustomerActions customer={customer} />
              </div>
            </div>
          ))
        ) : (
          <DataTableMobileEmpty
            icon={<Building2 className="h-5 w-5" />}
            title={
              hasActiveFilters
                ? "Arama kriterine uygun müşteri bulunamadı"
                : "Henüz müşteri eklenmemiş"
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
          Firma / Müşteri Adı
        </DataTableSortableHeadCell>
        <DataTableSortableHeadCell
          sortKey="phone"
          currentSortBy={sortBy}
          currentSortDir={sortDir}
          onSort={toggleSort}
        >
          Telefon
        </DataTableSortableHeadCell>
        <DataTableHeadCell align="right">İşlemler</DataTableHeadCell>
      </DataTableHead>
      <DataTableBody>
        {items.length > 0 ? (
          items.map((customer) => (
            <DataTableRow key={customer.id}>
              <DataTableCell>
                <span className="font-semibold text-sm text-foreground">
                  {customer.name}
                </span>
              </DataTableCell>
              <DataTableCell>
                <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  {customer.phone || "Belirtilmemiş"}
                </div>
              </DataTableCell>
              <DataTableCell align="right">
                <CustomerActions customer={customer} />
              </DataTableCell>
            </DataTableRow>
          ))
        ) : (
          <DataTableEmpty
            colSpan={3}
            icon={<Building2 className="h-5 w-5" />}
            title={
              hasActiveFilters
                ? "Arama kriterine uygun müşteri bulunamadı"
                : "Henüz müşteri eklenmemiş"
            }
          />
        )}
      </DataTableBody>
    </DataTable>
  )
}
