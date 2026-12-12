import { queryTodayProductionsReport } from "@/lib/data/table-queries"
import { formatDateTR, formatNumber, formatTimeTR } from "@/lib/utils"
import { PrintControls } from "./print-controls"

export const dynamic = "force-dynamic"

function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

export default async function PrintTodayProductionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const search = firstParam(sp.search)
  const type = firstParam(sp.type)
  const machineId = firstParam(sp.machineId)
  const sortBy = firstParam(sp.sortBy)
  const sortDir = firstParam(sp.sortDir)

  const report = await queryTodayProductionsReport({
    search,
    type,
    machineId,
    sortBy,
    sortDir,
  })

  const now = new Date()
  const activeFilterLabels: string[] = []
  if (type === "production") activeFilterLabels.push("Tür: Üretim")
  if (type === "stock_in") activeFilterLabels.push("Tür: Stok Girişi")
  if (report.machineName) activeFilterLabels.push(`Makine: ${report.machineName}`)
  if (search?.trim()) activeFilterLabels.push(`Arama: "${search.trim()}"`)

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
          }
        }
      `}</style>

      <PrintControls />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5 sm:py-8 print:max-w-none print:px-0 print:py-0">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-2 border-slate-900 pb-4 mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <img
              src="/TetikpetLogo.png"
              alt="Tetikpet"
              className="h-10 w-auto object-contain"
            />
            <div>
              <h1 className="font-heading text-xl font-bold tracking-tight text-slate-950">
                Bugünün Üretim & Stok Girişi Raporu
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Tarih:{" "}
                <strong className="font-mono text-slate-900">
                  {formatDateTR(now)}
                </strong>{" "}
                • Oluşturulma:{" "}
                <strong className="font-mono text-slate-900">
                  {formatTimeTR(now)}
                </strong>
              </p>
            </div>
          </div>

          {activeFilterLabels.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {activeFilterLabels.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </header>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Toplam Kayıt
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
              {formatNumber(report.totalCount)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Üretim Toplamı
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
              {formatNumber(report.productionTotal)} Adet
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Stok Girişi Toplamı
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
              {formatNumber(report.stockInTotal)} Adet
            </p>
          </div>
          <div className="rounded-lg border border-slate-900/20 bg-slate-100 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Genel Toplam
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-950 tabular-nums">
              {formatNumber(report.totalQuantity)} Adet
            </p>
          </div>
        </section>

        {report.items.length > 0 ? (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full min-w-[540px] print:min-w-0 border-collapse text-xs">
            <thead className="print:table-header-group">
              <tr className="border-y border-slate-300 bg-slate-100 text-left text-[11px] font-bold uppercase tracking-wider text-slate-700">
                <th className="py-2.5 px-3 w-10">#</th>
                <th className="py-2.5 px-3 w-20">Saat</th>
                <th className="py-2.5 px-3 w-28">Tür</th>
                <th className="py-2.5 px-3">Ürün</th>
                <th className="py-2.5 px-3">Kaynak / Makine</th>
                <th className="py-2.5 px-3 text-right w-28">Adet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {report.items.map((item, idx) => {
                const isStockIn = item.type === "stock_in"
                return (
                  <tr
                    key={item.id}
                    className="break-inside-avoid print:break-inside-avoid"
                  >
                    <td className="py-2 px-3 font-mono text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-700 tabular-nums">
                      {formatTimeTR(item.created_at)}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-800">
                      {isStockIn ? "Stok Girişi" : "Üretim"}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-950">
                      {item.products?.name || "---"}
                    </td>
                    <td className="py-2 px-3 text-slate-700">
                      {isStockIn ? "Dış Alım" : item.machines?.name || "---"}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-950 tabular-nums">
                      +{formatNumber(item.quantity)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-900 bg-slate-50 font-bold text-slate-950">
                <td colSpan={5} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px]">
                  Genel Toplam ({formatNumber(report.totalCount)} kayıt)
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-sm tabular-nums">
                  +{formatNumber(report.totalQuantity)}
                </td>
              </tr>
            </tfoot>
            </table>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 py-12 text-center text-sm text-slate-500">
            Raporlanacak kayıt bulunamadı.
          </div>
        )}
      </div>
    </div>
  )
}
