"use client"

import { useEffect } from "react"
import { ActionButton } from "@/components/custom/action-button"
import { Printer, X } from "lucide-react"

export function PrintControls({ autoPrint = false }: { autoPrint?: boolean }) {
  useEffect(() => {
    if (!autoPrint) return
    const timer = setTimeout(() => {
      window.print()
    }, 250)
    return () => clearTimeout(timer)
  }, [autoPrint])

  return (
    <div className="print:hidden sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-500">
          Yazdırma önizlemesi
        </span>
        <div className="flex items-center gap-2">
          <ActionButton
            variant="secondary"
            size="sm"
            icon={<X className="h-3.5 w-3.5" />}
            onClick={() => window.close()}
          >
            Kapat
          </ActionButton>
          <ActionButton
            size="sm"
            icon={<Printer className="h-3.5 w-3.5" />}
            onClick={() => window.print()}
          >
            Yazdır
          </ActionButton>
        </div>
      </div>
    </div>
  )
}
