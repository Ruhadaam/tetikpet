"use client"

import { useState } from "react"
import { deleteCustomer, updateCustomer } from "@/actions/data.actions"
import type { Customer } from "@/types"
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
import { MoreHorizontal, Pencil, Trash2, User, AlertTriangle } from "lucide-react"
import { toast } from "sonner"
import { ActionButton } from "@/components/custom/action-button"

export function CustomerActions({ customer }: { customer: Customer }) {
  const [isUpdateOpen, setIsUpdateOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: customer.name,
    phone: customer.phone ?? "",
  })

  function handleOpenUpdate(nextOpen: boolean) {
    if (nextOpen) {
      setFormData({ name: customer.name, phone: customer.phone ?? "" })
    }
    setIsUpdateOpen(nextOpen)
  }

  async function onUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name.trim()) return

    setLoading(true)
    try {
      await updateCustomer(customer.id, {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
      })
      toast.success("Müşteri başarıyla güncellendi.")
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
      await deleteCustomer(customer.id)
      toast.success("Müşteri silindi.")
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
            aria-label="Müşteri işlemleri"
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
                    <User className="h-5 w-5" />
                  </div>
                  <DialogTitle className="font-heading text-xl font-bold tracking-tight">
                    Müşteriyi Düzenle
                  </DialogTitle>
                </div>
              </DialogHeader>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                  Firma / Müşteri Adı
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                  Telefon Numarası
                </label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5 font-mono"
                />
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
                  Müşteriyi Sil?
                </DialogTitle>
              </div>
            </DialogHeader>
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">{customer.name}</strong> silinecek.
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
