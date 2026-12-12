"use client"

import { useState } from "react"
import { createProduct } from "@/actions/data.actions"
import { isSystemCategory } from "@/lib/constants"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Plus, Box, Lock } from "lucide-react"
import { toast } from "sonner"
import { ActionButton } from "@/components/custom/action-button"

export function AddProductDialog({ categories = [] }: { categories?: string[] }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    stock_quantity: 0,
  })

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error("Lütfen tüm zorunlu alanları doldurun.")
      return
    }

    setLoading(true)
    try {
      await createProduct({
        name: formData.name.trim(),
        category: formData.category.trim() || null,
        stock_quantity: formData.stock_quantity,
      })
      toast.success("Ürün başarıyla kataloğa eklendi.")
      setOpen(false)
      setFormData({
        name: "",
        category: "",
        stock_quantity: 0,
      })
    } catch (error: unknown) {
      console.error(error)
      toast.error(
        error instanceof Error ? error.message : "Ürün eklenirken bir hata oluştu."
      )
    } finally {
      setLoading(false)
    }
  }

  const isFormValid = formData.name.trim() !== ""

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <ActionButton size="lg" icon={<Plus className="h-4 w-4" />}>
          Yeni Ürün
        </ActionButton>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden">
        <form onSubmit={onSubmit}>
          <div className="p-5 sm:p-7 space-y-5 max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain">
            <DialogHeader className="text-left space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <Box className="h-5 w-5" />
                </div>
                <DialogTitle className="font-heading text-xl font-bold tracking-tight">
                  Ürün Tanımla
                </DialogTitle>
              </div>
            </DialogHeader>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                  Ürün Adı
                </label>
                <Input
                  placeholder="Örn: Mavi Plastik Kapak"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5"
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                  Başlangıç Stoku
                </label>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={formData.stock_quantity}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      stock_quantity: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5 font-mono font-semibold"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                Kategori
              </label>
              <Input
                list="add-product-category-suggestions"
                placeholder="Örn: Preform, Kapak, Şişe..."
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5"
              />
              {categories.length > 0 && (
                <>
                  <datalist id="add-product-category-suggestions">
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

          <DialogFooter className="bg-muted/35 border-t border-border/70 px-5 sm:px-7 py-3.5 sm:py-4">
            <ActionButton
              type="submit"
              loading={loading}
              disabled={!isFormValid}
              className="w-full sm:w-auto"
            >
              Ürünü Kaydet
            </ActionButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
