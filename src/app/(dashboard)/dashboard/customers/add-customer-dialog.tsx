"use client"

import { useState } from "react"
import { createCustomer } from "@/actions/data.actions"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Plus, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { ActionButton } from "@/components/custom/action-button"

export function AddCustomerDialog() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  })

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error("Lütfen müşteri adını girin.")
      return
    }

    setLoading(true)
    try {
      await createCustomer({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
      })
      toast.success("Müşteri başarıyla eklendi.")
      setOpen(false)
      setFormData({
        name: "",
        phone: "",
      })
    } catch (error: unknown) {
      console.error(error)
      toast.error(
        error instanceof Error ? error.message : "Müşteri eklenirken bir hata oluştu."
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
          Yeni Müşteri
        </ActionButton>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden">
        <form onSubmit={onSubmit}>
          <div className="p-5 sm:p-7 space-y-5 max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain">
            <DialogHeader className="text-left space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <UserPlus className="h-5 w-5" />
                </div>
                <DialogTitle className="font-heading text-xl font-bold tracking-tight">
                  Yeni Müşteri
                </DialogTitle>
              </div>
            </DialogHeader>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                Firma / Müşteri Adı
              </label>
              <Input
                placeholder="Örn: X Otomotiv A.Ş."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5 font-medium"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                Telefon Numarası
              </label>
              <Input
                type="tel"
                placeholder="0555 123 4567"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5 font-mono"
              />
            </div>
          </div>

          <DialogFooter className="bg-muted/35 border-t border-border/70 px-5 sm:px-7 py-3.5 sm:py-4">
            <ActionButton
              type="submit"
              loading={loading}
              disabled={!isFormValid}
              className="w-full sm:w-auto"
            >
              Müşteriyi Kaydet
            </ActionButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
