"use client"

import { useState } from "react"
import { deleteProductRecipe } from "@/actions/data.actions"
import { isSystemCategory } from "@/lib/constants"
import { formatNumber } from "@/lib/utils"
import type {
  GroupedRecipe,
  PaginatedResponse,
  Product,
  ProductRecipeItem,
} from "@/types"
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
import { ActionButton } from "@/components/custom/action-button"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import { RecipeDialog } from "./recipe-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useTableQuery } from "@/hooks/use-table-query"
import {
  AlertTriangle,
  Gauge,
  Layers,
  Lock,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

const CAPACITY_OPTIONS: SearchableSelectOption[] = [
  { value: "ALL", label: "Tümü" },
  { value: "AVAILABLE", label: "Üretilebilir" },
  { value: "SHORTAGE", label: "Stok Yetersiz" },
]

export function RecipesClient({
  initialData,
  products,
  recipes,
}: {
  initialData: PaginatedResponse<GroupedRecipe>
  products: Product[]
  recipes: ProductRecipeItem[]
}) {
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [deletingGroup, setDeletingGroup] = useState<GroupedRecipe | null>(null)
  const [deleting, setDeleting] = useState(false)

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
    endpoint: "/api/recipes",
    initialData,
    initialFilters: { capacity: "ALL" },
    defaultSortBy: "product_name",
    defaultSortDir: "asc",
  })

  async function handleConfirmDelete() {
    if (!deletingGroup) return
    setDeleting(true)
    try {
      await deleteProductRecipe(deletingGroup.product.id)
      toast.success(`${deletingGroup.product.name} reçetesi silindi.`)
      setDeletingGroup(null)
      void refetch()
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Reçete silinemedi.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <DataTable
        title="Tanımlı Ürün Reçeteleri"
        loading={loading}
        badge={
          <StatusBadge variant="cobalt" mono>
            {formatNumber(totalCount)} reçete
          </StatusBadge>
        }
        toolbar={
          <>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Mamul veya hammadde ara..."
              className="sm:w-64"
            />

            <div className="w-full sm:w-44">
              <SearchableSelect
                size="toolbar"
                value={filters.capacity}
                onValueChange={(val) => setFilter("capacity", val)}
                options={CAPACITY_OPTIONS}
                placeholder="Tümü"
                searchPlaceholder="Kapasite ara..."
                leadingIcon={<Gauge className="h-4 w-4" />}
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
            items.map((group) => {
              const capacityVariant =
                group.maxProducible === 0
                  ? "danger"
                  : group.maxProducible < 10
                    ? "cyan"
                    : "emerald"

              return (
                <div key={group.product.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="font-semibold text-sm text-foreground break-words">
                        {group.product.name}
                      </p>
                      <StatusBadge variant={capacityVariant} dot mono>
                        {group.maxProducible > 0
                          ? `En fazla ${formatNumber(group.maxProducible)} adet`
                          : "Stok yetersiz"}
                      </StatusBadge>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          aria-label="Reçete işlemleri"
                          className="h-9 w-9 p-0 hover:bg-muted rounded-lg shrink-0"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-[170px] rounded-xl shadow-xl border border-border p-1"
                      >
                        <DropdownMenuItem
                          onClick={() => setEditingProductId(group.product.id)}
                          className="rounded-lg py-2 cursor-pointer font-medium"
                        >
                          <Pencil className="mr-2 h-4 w-4 text-muted-foreground" /> Düzenle
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive focus:bg-destructive/10 rounded-lg py-2 cursor-pointer font-medium"
                          onClick={() => setDeletingGroup(group)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Reçeteyi Sil
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => {
                      const stock = item.material?.stock_quantity ?? 0
                      const isLow = stock < item.quantity_per_unit
                      const isPreform = isSystemCategory(item.material?.category)
                      return (
                        <StatusBadge
                          key={item.id}
                          variant={isLow ? "danger" : isPreform ? "cobalt" : "neutral"}
                          icon={isPreform ? <Lock className="h-3 w-3" /> : undefined}
                        >
                          <span className="font-mono font-bold">
                            {item.quantity_per_unit}×
                          </span>{" "}
                          {item.material?.name ?? "Silinmiş Ürün"}
                        </StatusBadge>
                      )
                    })}
                  </div>
                </div>
              )
            })
          ) : (
            <DataTableMobileEmpty
              icon={<Layers className="h-5 w-5" />}
              title={
                hasActiveFilters
                  ? "Arama kriterine uygun reçete bulunamadı"
                  : "Henüz ürün reçetesi oluşturulmamış"
              }
            />
          )
        }
      >
        <DataTableHead>
          <DataTableSortableHeadCell
            sortKey="product_name"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
          >
            Mamul Ürün
          </DataTableSortableHeadCell>
          <DataTableSortableHeadCell
            sortKey="components_count"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
          >
            Gerekli Bileşenler
          </DataTableSortableHeadCell>
          <DataTableSortableHeadCell
            sortKey="max_producible"
            currentSortBy={sortBy}
            currentSortDir={sortDir}
            onSort={toggleSort}
            align="center"
          >
            Üretilebilir Kapasite
          </DataTableSortableHeadCell>
          <DataTableHeadCell align="right">İşlemler</DataTableHeadCell>
        </DataTableHead>
        <DataTableBody>
          {items.length > 0 ? (
            items.map((group) => {
              const capacityVariant =
                group.maxProducible === 0
                  ? "danger"
                  : group.maxProducible < 10
                    ? "cyan"
                    : "emerald"

              return (
                <DataTableRow key={group.product.id}>
                  <DataTableCell>
                    <span className="font-semibold text-sm text-foreground">
                      {group.product.name}
                    </span>
                  </DataTableCell>

                  <DataTableCell className="whitespace-normal">
                    <div className="flex flex-wrap gap-1.5 max-w-md">
                      {group.items.map((item) => {
                        const stock = item.material?.stock_quantity ?? 0
                        const isLow = stock < item.quantity_per_unit
                        const isPreform = isSystemCategory(item.material?.category)
                        return (
                          <StatusBadge
                            key={item.id}
                            variant={isLow ? "danger" : isPreform ? "cobalt" : "neutral"}
                            icon={isPreform ? <Lock className="h-3 w-3" /> : undefined}
                          >
                            <span className="font-mono font-bold">
                              {item.quantity_per_unit}×
                            </span>{" "}
                            {item.material?.name ?? "Silinmiş Ürün"}
                          </StatusBadge>
                        )
                      })}
                    </div>
                  </DataTableCell>

                  <DataTableCell align="center">
                    <StatusBadge variant={capacityVariant} dot mono>
                      {group.maxProducible > 0
                        ? `En fazla ${formatNumber(group.maxProducible)} adet`
                        : "Stok yetersiz"}
                    </StatusBadge>
                  </DataTableCell>

                  <DataTableCell align="right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          aria-label="Reçete işlemleri"
                          className="h-8 w-8 p-0 hover:bg-muted rounded-lg"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-[170px] rounded-xl shadow-xl border border-border p-1"
                      >
                        <DropdownMenuItem
                          onClick={() => setEditingProductId(group.product.id)}
                          className="rounded-lg py-2 cursor-pointer font-medium"
                        >
                          <Pencil className="mr-2 h-4 w-4 text-muted-foreground" /> Düzenle
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive focus:bg-destructive/10 rounded-lg py-2 cursor-pointer font-medium"
                          onClick={() => setDeletingGroup(group)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Reçeteyi Sil
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </DataTableCell>
                </DataTableRow>
              )
            })
          ) : (
            <DataTableEmpty
              colSpan={4}
              icon={<Layers className="h-5 w-5" />}
              title={
                hasActiveFilters
                  ? "Arama kriterine uygun reçete bulunamadı"
                  : "Henüz ürün reçetesi oluşturulmamış"
              }
            />
          )}
        </DataTableBody>
      </DataTable>

      {editingProductId && (
        <RecipeDialog
          products={products}
          recipes={recipes}
          mode="edit"
          initialProductId={editingProductId}
          open={Boolean(editingProductId)}
          onOpenChange={(next) => {
            if (!next) setEditingProductId(null)
          }}
        />
      )}

      <Dialog
        open={Boolean(deletingGroup)}
        onOpenChange={(next) => {
          if (!next) setDeletingGroup(null)
        }}
      >
        <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden">
          <div className="p-5 sm:p-7 space-y-4">
            <DialogHeader className="text-left space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="bg-destructive/10 p-2 rounded-lg text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <DialogTitle className="font-heading text-xl font-bold tracking-tight text-destructive">
                  Reçeteyi Sil?
                </DialogTitle>
              </div>
            </DialogHeader>
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">{deletingGroup?.product.name}</strong> reçetesi silinecek.
            </p>
          </div>

          <DialogFooter className="bg-muted/35 border-t border-border/70 px-5 sm:px-7 py-3.5 sm:py-4 gap-2.5">
            <ActionButton
              variant="ghost"
              onClick={() => setDeletingGroup(null)}
              className="w-full sm:w-auto"
            >
              İptal
            </ActionButton>
            <ActionButton
              variant="danger"
              onClick={handleConfirmDelete}
              loading={deleting}
              className="w-full sm:w-auto"
            >
              Evet, Reçeteyi Sil
            </ActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
