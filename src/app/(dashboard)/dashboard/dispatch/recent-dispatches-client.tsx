"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { deleteDispatch } from "@/actions/data.actions"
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
import { ActionButton } from "@/components/custom/action-button"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useTableQuery } from "@/hooks/use-table-query"
import { DispatchSlipSheet } from "@/components/shared/dispatch-slip-sheet"
import { EditDispatchDialog } from "./edit-dispatch-dialog"
import {
  AlertTriangle,
  Clock,
  Eye,
  History,
  Pencil,
  Printer,
  Trash2,
  User,
  Users,
} from "lucide-react"
import { formatDateTR, formatNumber } from "@/lib/utils"
import { toast } from "sonner"
import type {
  Customer,
  DispatchWithRelations,
  PaginatedResponse,
  ProductOption,
} from "@/types"

export function RecentDispatchesClient({
  initialData,
  customers,
  products,
}: {
  initialData: PaginatedResponse<DispatchWithRelations, { todayTotal: number }>
  customers: Customer[]
  products: ProductOption[]
}) {
  const router = useRouter()
  const [selectedDispatch, setSelectedDispatch] =
    useState<DispatchWithRelations | null>(null)
  const [editingDispatch, setEditingDispatch] =
    useState<DispatchWithRelations | null>(null)
  const [deletingDispatch, setDeletingDispatch] =
    useState<DispatchWithRelations | null>(null)
  const [deleting, setDeleting] = useState(false)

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

  async function handleConfirmDelete() {
    if (!deletingDispatch) return
    setDeleting(true)
    try {
      await deleteDispatch(deletingDispatch.id)
      toast.success("Sevkiyat kaydı silindi.")
      setDeletingDispatch(null)
      void refetch()
      router.refresh()
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Sevkiyat kaydı silinemedi."
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <DataTable
        title="Son Sevkiyat Kayıtları"
        loading={loading}
        badge={
          <StatusBadge variant="cobalt" mono>
            Bugün Çıkan: {formatNumber(todayTotal)} Adet
          </StatusBadge>
        }
        toolbar={
          <>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Fiş no, ürün veya müşteri ara..."
              className="sm:w-64"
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
          <DataTableHeadCell>Alıcı / Müşteri</DataTableHeadCell>
          <DataTableHeadCell align="right">İşlem</DataTableHeadCell>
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
                  <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    {d.customers?.name || "Silinmiş Müşteri"}
                  </div>
                </DataTableCell>
                <DataTableCell align="right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <ActionButton
                      variant="secondary"
                      size="sm"
                      icon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => setSelectedDispatch(d)}
                    >
                      Detay
                    </ActionButton>
                    <ActionButton
                      variant="secondary"
                      size="sm"
                      icon={<Pencil className="h-3.5 w-3.5" />}
                      onClick={() => setEditingDispatch(d)}
                    >
                      Güncelle
                    </ActionButton>
                    <ActionButton
                      variant="ghost"
                      size="sm"
                      icon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => setDeletingDispatch(d)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      Sil
                    </ActionButton>
                  </div>
                </DataTableCell>
              </DataTableRow>
            ))
          ) : (
            <DataTableEmpty
              colSpan={3}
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

      <Dialog
        open={Boolean(selectedDispatch)}
        onOpenChange={(open) => {
          if (!open) setSelectedDispatch(null)
        }}
      >
        <DialogContent className="sm:max-w-[740px] p-0 overflow-hidden gap-0">
          {selectedDispatch && (
            <>
              <DialogHeader className="sr-only">
                <DialogTitle>Sevkiyat Detayı</DialogTitle>
                <DialogDescription>
                  {selectedDispatch.customers?.name || "Silinmiş Müşteri"} •{" "}
                  {formatDateTR(selectedDispatch.created_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="p-5 sm:p-6 max-h-[75dvh] overflow-y-auto overscroll-contain bg-muted/20">
                <div className="rounded-lg border border-border/80 bg-white p-5 sm:p-6 shadow-xs">
                  <DispatchSlipSheet dispatch={selectedDispatch} />
                </div>
              </div>

              <DialogFooter className="bg-muted/35 border-t border-border/70 px-6 py-3.5 sm:items-center sm:justify-between">
                <div className="text-xs text-muted-foreground font-mono tabular-nums">
                  Toplam Paket:{" "}
                  <strong className="text-foreground">
                    {formatNumber(selectedDispatch.total_packages)}
                  </strong>{" "}
                  • Genel Toplam:{" "}
                  <strong className="text-foreground">
                    {formatNumber(selectedDispatch.total_quantity)} Adet
                  </strong>
                </div>
                <div className="flex items-center gap-2">
                  <ActionButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedDispatch(null)}
                  >
                    Kapat
                  </ActionButton>
                  <ActionButton
                    variant="primary"
                    size="sm"
                    icon={<Printer className="h-3.5 w-3.5" />}
                    onClick={() =>
                      window.open(
                        `/print/dispatch/${selectedDispatch.id}?autoprint=1`,
                        "_blank",
                        "noopener,noreferrer"
                      )
                    }
                  >
                    Yazdır
                  </ActionButton>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <EditDispatchDialog
        dispatch={editingDispatch}
        products={products}
        customers={customers}
        open={Boolean(editingDispatch)}
        onOpenChange={(next) => {
          if (!next) setEditingDispatch(null)
        }}
        onSuccess={() => {
          void refetch()
          router.refresh()
        }}
      />

      <Dialog
        open={Boolean(deletingDispatch)}
        onOpenChange={(next) => {
          if (!next && !deleting) setDeletingDispatch(null)
        }}
      >
        <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden gap-0">
          <div className="p-7 space-y-4">
            <DialogHeader className="text-left space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="bg-destructive/10 p-2 rounded-lg text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <DialogTitle className="font-heading text-xl font-bold tracking-tight text-destructive">
                  Sevkiyat Kaydını Sil?
                </DialogTitle>
              </div>
            </DialogHeader>
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">
                {deletingDispatch?.customers?.name || "Silinmiş Müşteri"}
              </strong>{" "}
              alıcısına ait{" "}
              <span className="font-mono">
                {deletingDispatch ? formatDateTR(deletingDispatch.created_at) : ""}
              </span>{" "}
              tarihli sevkiyat kaydı silinecek ve düşülen stoklar geri eklenecektir.
            </p>
          </div>

          <DialogFooter className="bg-muted/35 border-t border-border/70 px-7 py-4 gap-2.5">
            <ActionButton
              variant="ghost"
              onClick={() => setDeletingDispatch(null)}
              disabled={deleting}
            >
              İptal
            </ActionButton>
            <ActionButton
              variant="danger"
              onClick={handleConfirmDelete}
              loading={deleting}
            >
              Evet, Sil
            </ActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
