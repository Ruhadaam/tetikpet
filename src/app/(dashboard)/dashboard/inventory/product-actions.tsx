"use client"

import { useState } from "react"
import { deleteProduct, updateProduct } from "@/actions/data.actions"
import { isSystemCategory } from "@/lib/constants"
import { cn, formatNumber } from "@/lib/utils"
import type { Product } from "@/types"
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
import { Input } from "@/components/ui/input"
import { MoreHorizontal, Pencil, Trash2, Box, AlertTriangle, Lock } from "lucide-react"
import { toast } from "sonner"
import { ActionButton } from "@/components/custom/action-button"

export function ProductActions({
  product,
  categories = [],
}: {
  product: Product
  categories?: string[]
}) {
  const [isUpdateOpen, setIsUpdateOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: product.name,
    category: product.category ?? "",
  })

  function handleOpenUpdate(nextOpen: boolean) {
    if (nextOpen) {
      setFormData({
        name: product.name,
        category: product.category ?? "",
      })
    }
    setIsUpdateOpen(nextOpen)
  }

  async function onUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name.trim()) return

    setLoading(true)
    try {
      await updateProduct(product.id, {
        name: formData.name.trim(),
        category: formData.category.trim() || null,
      })
      toast.success("Ürün başarıyla güncellendi.")
      setIsUpdateOpen(false)
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Hata oluştu.")
    } finally {
      setLoading(false)
    }
  }

  async function onDelete() {
    setLoading(true)
    try {
      await deleteProduct(product.id)
      toast.success("Ürün silindi.")
      setIsDeleteOpen(false)
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Hata oluştu.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            aria-label="Ürün işlemleri"
            className="h-9 w-9 sm:h-8 sm:w-8 p-0 hover:bg-muted rounded-lg"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-[170px] rounded-xl shadow-xl border border-border p-1"
        >
          <DropdownMenuItem
            onClick={() => handleOpenUpdate(true)}
            className="rounded-lg py-2 cursor-pointer font-medium"
          >
            <Pencil className="mr-2 h-4 w-4 text-muted-foreground" /> Düzenle
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive focus:bg-destructive/10 rounded-lg py-2 cursor-pointer font-medium"
            onClick={() => setIsDeleteOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" /> Sil
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isUpdateOpen} onOpenChange={handleOpenUpdate}>
        <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden">
          <form onSubmit={onUpdate}>
            <div className="p-5 sm:p-7 space-y-5 max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain">
              <DialogHeader className="text-left space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <div className="bg-primary/10 p-2 rounded-lg text-primary">
                    <Box className="h-5 w-5" />
                  </div>
                  <DialogTitle className="font-heading text-xl font-bold tracking-tight">
                    Ürünü Düzenle
                  </DialogTitle>
                </div>
              </DialogHeader>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                    Ürün Adı
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5"
                    required
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-1">
                  <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                    Mevcut Stok
                  </label>
                  <div className="h-11 flex items-center bg-muted/50 border border-border/70 rounded-lg px-3.5 font-mono font-bold tabular-nums text-muted-foreground text-sm">
                    {formatNumber(product.stock_quantity)} Adet
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                  Kategori
                </label>
                <Input
                  list={`edit-product-categories-${product.id}`}
                  placeholder="Örn: Preform, Kapak, Şişe..."
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5"
                />
                {categories.length > 0 && (
                  <>
                    <datalist id={`edit-product-categories-${product.id}`}>
                      {categories.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {categories.map((cat) => {
                        const isSelected =
                          formData.category.trim().toLocaleLowerCase("tr-TR") ===
                          cat.toLocaleLowerCase("tr-TR")
                        const locked = isSystemCategory(cat)
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                category: isSelected ? "" : cat,
                              })
                            }
                            className={cn(
                              "btn-motion inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold border cursor-pointer",
                              isSelected
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-muted/60 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                            )}
                          >
                            {locked && <Lock className="h-3 w-3" />}
                            {cat}
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

            <DialogFooter className="bg-muted/35 border-t border-border/70 px-5 sm:px-7 py-3.5 sm:py-4 gap-2.5">
              <ActionButton
                variant="ghost"
                onClick={() => setIsUpdateOpen(false)}
                className="w-full sm:w-auto"
              >
                İptal
              </ActionButton>
              <ActionButton
                type="submit"
                loading={loading}
                className="w-full sm:w-auto"
              >
                Güncellemeyi Kaydet
              </ActionButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden">
          <div className="p-5 sm:p-7 space-y-4">
            <DialogHeader className="text-left space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="bg-destructive/10 p-2 rounded-lg text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <DialogTitle className="font-heading text-xl font-bold tracking-tight text-destructive">
                  Ürünü Sil?
                </DialogTitle>
              </div>
            </DialogHeader>
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">{product.name}</strong> silinecek.
            </p>
          </div>

          <DialogFooter className="bg-muted/35 border-t border-border/70 px-5 sm:px-7 py-3.5 sm:py-4 gap-2.5">
            <ActionButton
              variant="ghost"
              onClick={() => setIsDeleteOpen(false)}
              className="w-full sm:w-auto"
            >
              İptal
            </ActionButton>
            <ActionButton
              variant="danger"
              onClick={onDelete}
              loading={loading}
              className="w-full sm:w-auto"
            >
              Evet, Sil
            </ActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
