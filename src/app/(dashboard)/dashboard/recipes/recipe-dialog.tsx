"use client"

import { useMemo, useState } from "react"
import { saveProductRecipe } from "@/actions/data.actions"
import { isSystemCategory } from "@/lib/constants"
import type { Product, ProductRecipeItem } from "@/types"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ActionButton } from "@/components/custom/action-button"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import { Layers, Lock, Plus, Trash2, ArrowRight } from "lucide-react"
import { toast } from "sonner"

interface DraftRow {
  material_id: string
  quantity_per_unit: string
}

function buildRowsForProduct(
  productId: string,
  recipes: ProductRecipeItem[]
): DraftRow[] {
  if (!productId) {
    return [{ material_id: "", quantity_per_unit: "1" }]
  }
  const existing = recipes.filter((r) => r.product_id === productId)
  if (existing.length > 0) {
    return existing.map((item) => ({
      material_id: item.material_id,
      quantity_per_unit: String(item.quantity_per_unit),
    }))
  }
  return [{ material_id: "", quantity_per_unit: "1" }]
}

export function RecipeDialog({
  products,
  recipes,
  mode = "create",
  initialProductId = "",
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  products: Product[]
  recipes: ProductRecipeItem[]
  mode?: "create" | "edit"
  initialProductId?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [productId, setProductId] = useState(initialProductId)
  const [rows, setRows] = useState<DraftRow[]>(() =>
    buildRowsForProduct(initialProductId, recipes)
  )

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen

  function setOpen(next: boolean) {
    if (next) {
      const targetId = mode === "edit" ? initialProductId : ""
      setProductId(targetId)
      setRows(buildRowsForProduct(targetId, recipes))
    }
    if (isControlled) {
      controlledOnOpenChange?.(next)
    } else {
      setInternalOpen(next)
    }
  }

  const productIdsWithRecipes = useMemo(
    () => new Set(recipes.map((r) => r.product_id)),
    [recipes]
  )

  const productOptions = useMemo<SearchableSelectOption[]>(
    () =>
      products.map((p) => ({
        value: p.id,
        label: p.name,
        searchText: p.category ?? "",
        badge:
          productIdsWithRecipes.has(p.id) && mode === "create" ? (
            <span className="text-[11px] font-mono text-muted-foreground">
              Reçeteli
            </span>
          ) : undefined,
      })),
    [products, productIdsWithRecipes, mode]
  )

  const sortedMaterials = useMemo(() => {
    return [...products].sort((a, b) => {
      const aSys = isSystemCategory(a.category)
      const bSys = isSystemCategory(b.category)
      if (aSys !== bSys) return aSys ? -1 : 1
      return a.name.localeCompare(b.name, "tr-TR")
    })
  }, [products])

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? null,
    [products, productId]
  )

  function handleProductChange(nextProductId: string) {
    setProductId(nextProductId)
    setRows(buildRowsForProduct(nextProductId, recipes))
  }

  function updateRow(index: number, patch: Partial<DraftRow>) {
    setRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    )
  }

  function addRow() {
    setRows((prev) => [...prev, { material_id: "", quantity_per_unit: "1" }])
  }

  function removeRow(index: number) {
    setRows((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev))
  }

  const validItems = useMemo(() => {
    return rows
      .map((row) => ({
        material_id: row.material_id,
        quantity_per_unit: Math.floor(Number(row.quantity_per_unit) || 0),
      }))
      .filter((item) => item.material_id !== "" && item.quantity_per_unit > 0)
  }, [rows])

  const isFormValid =
    productId !== "" &&
    rows.length > 0 &&
    validItems.length === rows.length &&
    new Set(validItems.map((i) => i.material_id)).size === validItems.length

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isFormValid) {
      toast.error("Lütfen ürün ve tüm bileşen satırlarını eksiksiz doldurun.")
      return
    }

    setLoading(true)
    try {
      await saveProductRecipe(productId, validItems)
      toast.success("Ürün reçetesi kaydedildi.")
      setOpen(false)
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Reçete kaydedilirken bir hata oluştu."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {mode === "create" && (
        <DialogTrigger asChild>
          <ActionButton size="lg" icon={<Plus className="h-4 w-4" />}>
            Yeni Reçete
          </ActionButton>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[580px] p-0 overflow-hidden">
        <form onSubmit={onSubmit}>
          <div className="p-5 sm:p-7 space-y-5 max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain">
            <DialogHeader className="text-left space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <Layers className="h-5 w-5" />
                </div>
                <DialogTitle className="font-heading text-xl font-bold tracking-tight">
                  {mode === "edit" ? "Reçeteyi Düzenle" : "Ürün Reçetesi Hazırla"}
                </DialogTitle>
              </div>
            </DialogHeader>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                Üretilecek Ürün (Mamul)
              </label>
              <SearchableSelect
                value={productId}
                onValueChange={handleProductChange}
                options={productOptions}
                disabled={mode === "edit"}
                placeholder="Mamul ürünü seçin..."
                searchPlaceholder="Mamul ürün ara..."
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                  Bileşenler
                </label>
                <ActionButton
                  variant="secondary"
                  size="sm"
                  icon={<Plus className="h-3.5 w-3.5" />}
                  onClick={addRow}
                >
                  Bileşen Ekle
                </ActionButton>
              </div>

              <div className="space-y-2.5">
                {rows.map((row, index) => {
                  const takenByOthers = new Set(
                    rows
                      .filter((_, i) => i !== index)
                      .map((r) => r.material_id)
                      .filter(Boolean)
                  )
                  const materialOptions: SearchableSelectOption[] = sortedMaterials
                    .filter((m) => m.id !== productId && !takenByOthers.has(m.id))
                    .map((m) => ({
                      value: m.id,
                      label: m.name,
                      searchText: m.category ?? "",
                      icon: isSystemCategory(m.category) ? (
                        <Lock className="h-3 w-3 text-primary" />
                      ) : undefined,
                    }))

                  return (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-xl border border-border/80 bg-muted/25 p-2.5"
                    >
                      <div className="flex-1 min-w-0">
                        <SearchableSelect
                          value={row.material_id}
                          onValueChange={(val) =>
                            updateRow(index, { material_id: val })
                          }
                          options={materialOptions}
                          placeholder="Preform veya hammadde seçin..."
                          searchPlaceholder="Hammadde ara..."
                          triggerClassName="h-10"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex-1 sm:w-24 sm:flex-none">
                          <Input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            value={row.quantity_per_unit}
                            onChange={(e) =>
                              updateRow(index, { quantity_per_unit: e.target.value })
                            }
                            aria-label="Birim başına tüketim adedi"
                            className="h-10 bg-background border border-input rounded-lg px-3 text-center font-mono font-bold"
                          />
                        </div>
                        <span className="text-xs text-muted-foreground font-medium shrink-0">
                          Adet
                        </span>
                        <button
                          type="button"
                          onClick={() => removeRow(index)}
                          disabled={rows.length <= 1}
                          aria-label="Bileşeni kaldır"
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

            {selectedProduct && validItems.length > 0 && (
              <div className="rounded-xl border border-primary/20 bg-primary/[0.05] px-4 py-3 text-xs">
                <p className="font-semibold text-primary mb-1">Önizleme</p>
                <div className="flex flex-wrap items-center gap-1.5 text-foreground font-medium">
                  <span className="font-mono font-bold">1×</span>
                  <span>{selectedProduct.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-primary shrink-0" />
                  {validItems.map((item, idx) => {
                    const mat = products.find((p) => p.id === item.material_id)
                    return (
                      <span
                        key={item.material_id}
                        className="inline-flex items-center gap-1 rounded-md bg-background border border-border/80 px-2 py-0.5 font-mono text-[11px]"
                      >
                        {idx > 0 && <span className="text-muted-foreground mr-0.5">+</span>}
                        <strong>{item.quantity_per_unit}×</strong>
                        <span className="font-sans font-medium">{mat?.name ?? "---"}</span>
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="bg-muted/35 border-t border-border/70 px-5 sm:px-7 py-3.5 sm:py-4 gap-2.5">
            <ActionButton
              variant="ghost"
              onClick={() => setOpen(false)}
              className="w-full sm:w-auto"
            >
              İptal
            </ActionButton>
            <ActionButton
              type="submit"
              loading={loading}
              disabled={!isFormValid}
              className="w-full sm:w-auto"
            >
              Reçeteyi Kaydet
            </ActionButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
