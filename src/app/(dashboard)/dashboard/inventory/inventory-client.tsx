"use client"

import { useMemo } from "react"
import { ProductActions } from "./product-actions"
import { isSystemCategory } from "@/lib/constants"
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
import { AlertTriangle, Lock, Package, Tag } from "lucide-react"
import { formatNumber } from "@/lib/utils"
import type { PaginatedResponse, Product } from "@/types"

const STOCK_STATUS_OPTIONS: SearchableSelectOption[] = [
  { value: "ALL", label: "Tüm Stoklar" },
  { value: "LOW", label: "Kritik (<10)" },
  { value: "NORMAL", label: "Normal (10+)" },
]

export function InventoryClient({
  initialData,
  categories,
}: {
  initialData: PaginatedResponse<Product, { totalStock: number }>
  categories: string[]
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
    endpoint: "/api/inventory",
    initialData,
    initialFilters: { category: "ALL", stockStatus: "ALL" },
    defaultSortBy: "name",
    defaultSortDir: "asc",
  })

  const categoryOptions = useMemo<SearchableSelectOption[]>(
    () => [
      { value: "ALL", label: "Tüm Kategoriler" },
      ...categories.map((cat) => ({
        value: cat,
        label: cat,
        icon: isSystemCategory(cat) ? (
          <Lock className="h-3 w-3 text-primary/70" />
        ) : undefined,
      })),
      { value: "UNCATEGORIZED", label: "Kategorisiz" },
    ],
    [categories]
  )

  const totalStock = meta?.totalStock ?? 0

  return (
    <DataTable
      title="Ürün Kataloğu"
      loading={loading}
      badge={
        <StatusBadge variant="cobalt" mono>
          {formatNumber(totalCount)} ürün
        </StatusBadge>
      }
      toolbar={
        <>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Ürün veya kategori ara..."
            className="sm:w-60"
          />

          <div className="grid grid-cols-2 sm:contents gap-2">
            <div className="w-full sm:w-48">
              <SearchableSelect
                size="toolbar"
                value={filters.category}
                onValueChange={(val) => setFilter("category", val)}
                options={categoryOptions}
                placeholder="Tüm Kategoriler"
                searchPlaceholder="Kategori ara..."
                leadingIcon={<Tag className="h-4 w-4" />}
              />
            </div>

            <div className="w-full sm:w-44">
              <SearchableSelect
                size="toolbar"
                value={filters.stockStatus}
                onValueChange={(val) => setFilter("stockStatus", val)}
                options={STOCK_STATUS_OPTIONS}
                placeholder="Tüm Stoklar"
                searchPlaceholder="Durum ara..."
                leadingIcon={<AlertTriangle className="h-4 w-4" />}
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
          extra={
            <span>
              Toplam Stok:{" "}
              <strong className="font-mono text-foreground">
                {formatNumber(totalStock)} Adet
              </strong>
            </span>
          }
        />
      }
      mobileContent={
        items.length > 0 ? (
          items.map((product) => {
            const lockedCategory = isSystemCategory(product.category)
            const isLow = product.stock_quantity < 10
            return (
              <div
                key={product.id}
                className="p-4 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="font-semibold text-sm text-foreground break-words">
                    {product.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {product.category ? (
                      <StatusBadge
                        variant={lockedCategory ? "cobalt" : "cyan"}
                        icon={lockedCategory ? <Lock className="h-3 w-3" /> : undefined}
                      >
                        {product.category}
                      </StatusBadge>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Kategorisiz
                      </span>
                    )}
                    {isLow && (
                      <span className="text-[10px] text-destructive font-semibold uppercase tracking-wider">
                        Kritik Stok
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isLow ? (
                    <StatusBadge variant="danger" mono>
                      {formatNumber(product.stock_quantity)}
                    </StatusBadge>
                  ) : (
                    <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                      {formatNumber(product.stock_quantity)}{" "}
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Adet
                      </span>
                    </span>
                  )}
                  <ProductActions product={product} categories={categories} />
                </div>
              </div>
            )
          })
        ) : (
          <DataTableMobileEmpty
            icon={<Package className="h-5 w-5" />}
            title={
              hasActiveFilters
                ? "Eşleşen ürün bulunamadı"
                : "Henüz ürün eklenmemiş"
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
          Ürün Adı
        </DataTableSortableHeadCell>
        <DataTableSortableHeadCell
          sortKey="category"
          currentSortBy={sortBy}
          currentSortDir={sortDir}
          onSort={toggleSort}
        >
          Kategori
        </DataTableSortableHeadCell>
        <DataTableSortableHeadCell
          sortKey="stock_quantity"
          currentSortBy={sortBy}
          currentSortDir={sortDir}
          onSort={toggleSort}
          align="center"
        >
          Mevcut Stok
        </DataTableSortableHeadCell>
        <DataTableHeadCell align="right">İşlemler</DataTableHeadCell>
      </DataTableHead>
      <DataTableBody>
        {items.length > 0 ? (
          items.map((product) => {
            const lockedCategory = isSystemCategory(product.category)
            const isLow = product.stock_quantity < 10
            return (
              <DataTableRow key={product.id}>
                <DataTableCell>
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm text-foreground">
                      {product.name}
                    </span>
                    {isLow && (
                      <span className="text-[10px] text-destructive font-semibold uppercase tracking-wider mt-0.5">
                        Kritik Stok
                      </span>
                    )}
                  </div>
                </DataTableCell>
                <DataTableCell>
                  {product.category ? (
                    <StatusBadge
                      variant={lockedCategory ? "cobalt" : "cyan"}
                      icon={lockedCategory ? <Lock className="h-3 w-3" /> : undefined}
                    >
                      {product.category}
                    </StatusBadge>
                  ) : (
                    <span className="text-xs text-muted-foreground/60">—</span>
                  )}
                </DataTableCell>
                <DataTableCell align="center">
                  {isLow ? (
                    <StatusBadge variant="danger" mono>
                      {formatNumber(product.stock_quantity)}
                    </StatusBadge>
                  ) : (
                    <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                      {formatNumber(product.stock_quantity)}
                    </span>
                  )}
                </DataTableCell>
                <DataTableCell align="right">
                  <ProductActions product={product} categories={categories} />
                </DataTableCell>
              </DataTableRow>
            )
          })
        ) : (
          <DataTableEmpty
            colSpan={4}
            icon={<Package className="h-5 w-5" />}
            title={
              hasActiveFilters
                ? "Eşleşen ürün bulunamadı"
                : "Henüz ürün eklenmemiş"
            }
          />
        )}
      </DataTableBody>
    </DataTable>
  )
}
