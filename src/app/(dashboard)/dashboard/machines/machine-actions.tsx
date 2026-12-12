"use client"

import { useState } from "react"
import { deleteMachine, updateMachine } from "@/actions/data.actions"
import type { Machine } from "@/types"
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
import { MoreHorizontal, Pencil, Trash2, Cpu, AlertTriangle } from "lucide-react"
import { toast } from "sonner"
import { ActionButton } from "@/components/custom/action-button"

export function MachineActions({ machine }: { machine: Machine }) {
  const [isUpdateOpen, setIsUpdateOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState(machine.name)

  function handleOpenUpdate(nextOpen: boolean) {
    if (nextOpen) {
      setName(machine.name)
    }
    setIsUpdateOpen(nextOpen)
  }

  async function onUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    try {
      await updateMachine(machine.id, name.trim())
      toast.success("Makine başarıyla güncellendi.")
      setIsUpdateOpen(false)
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Güncelleme sırasında bir hata oluştu."
      )
    } finally {
      setLoading(false)
    }
  }

  async function onDelete() {
    setLoading(true)
    try {
      await deleteMachine(machine.id)
      toast.success("Makine silindi.")
      setIsDeleteOpen(false)
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Silme sırasında bir hata oluştu."
      )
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
            className="h-9 w-9 sm:h-8 sm:w-8 p-0 hover:bg-muted rounded-lg"
          >
            <span className="sr-only">Menüyü aç</span>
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
        <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden">
          <form onSubmit={onUpdate}>
            <div className="p-5 sm:p-7 space-y-5">
              <DialogHeader className="text-left space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <div className="bg-primary/10 p-2 rounded-lg text-primary">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <DialogTitle className="font-heading text-xl font-bold tracking-tight">
                    Makineyi Düzenle
                  </DialogTitle>
                </div>
              </DialogHeader>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
                  Makine Adı
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Makine adı..."
                  autoFocus
                  className="h-11 bg-background border border-input focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15 rounded-lg px-3.5"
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
                Değişiklikleri Kaydet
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
                  Emin misiniz?
                </DialogTitle>
              </div>
            </DialogHeader>
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">{machine.name}</strong> silinecek.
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
