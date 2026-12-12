import { notFound } from "next/navigation"
import { getDispatchById } from "@/lib/data/queries"
import { DispatchSlipSheet } from "@/components/shared/dispatch-slip-sheet"
import { PrintControls } from "./print-controls"

export const dynamic = "force-dynamic"

function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

export default async function PrintDispatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const autoPrint = firstParam(sp.autoprint) === "1"

  const dispatch = await getDispatchById(id)
  if (!dispatch) {
    notFound()
  }

  return (
    <div className="min-h-dvh bg-white text-slate-900 print:bg-white print:text-slate-950">
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }
          html, body {
            background: #ffffff !important;
            color: #0f172a !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <PrintControls autoPrint={autoPrint} />

      <div className="mx-auto max-w-3xl px-3.5 sm:px-6 py-5 sm:py-8 print:max-w-none print:px-0 print:py-0">
        <DispatchSlipSheet dispatch={dispatch} />
      </div>
    </div>
  )
}
