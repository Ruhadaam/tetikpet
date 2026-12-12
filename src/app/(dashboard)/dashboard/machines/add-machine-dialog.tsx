"use client"

import { useState } from "react"
import { createMachine } from "@/actions/data.actions"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Plus, Cpu } from "lucide-react"
import { toast } from "sonner"
import { ActionButton } from "@/components/custom/action-button"

export function AddMachineDialog() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState("")

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      toast.error("Lütfen bir makine adı girin.")
      return
    }

    setLoading(true)
    try {
      await createMachine(name.trim())
      toast.success("Makine başarıyla eklendi.")
      setOpen(false)
      setName("")
    } catch (error: unknown) {
      console.error(error)
      toast.error(
        error instanceof Error ? error.message : "Makine eklenirken bir hata oluştu."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <ActionButton size="lg" icon={<Plus className="h-4 w-4" />}>
          Yeni Makine
        </ActionButton>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden">
        <form onSubmit={onSubmit}>
          <div className="p-5 sm:p-7 space-y-5">
            <DialogHeader className="text-left space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <Cpu className="h-5 w-5" />
                </div>
                <DialogTitle className="font-heading text-xl font-bold tracking-tight">
                  Makine Ekle
                </DialogTitle>
              </div>
            </DialogHeader>
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground"
              >
                Makine Tanımlayıcı Adı
              </label>
              <Input
                id="name"
                placeholder="Örn: Şişirme Makinesi-01"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5"
              />
            </div>
          </div>

          <DialogFooter className="bg-muted/35 border-t border-border/70 px-5 sm:px-7 py-3.5 sm:py-4">
            <ActionButton
              type="submit"
              loading={loading}
              className="w-full sm:w-auto"
            >
              Sisteme Kaydet
            </ActionButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
