import { formatDateTR, formatNumber } from "@/lib/utils"
import type { DispatchWithRelations } from "@/types"

export function DispatchSlipSheet({
  dispatch,
}: {
  dispatch: DispatchWithRelations
}) {
  return (
    <div
      className="bg-white text-slate-950"
      style={{
        printColorAdjust: "exact",
        WebkitPrintColorAdjust: "exact",
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-[1.25fr_1fr] gap-5 items-start">
        <div>
          <img
            src="/TetikpetLogo.png"
            alt="Tetik Pet Plastik San. Tic. Ltd. Şti."
            className="h-12 sm:h-14 w-auto object-contain mb-2"
          />
          <div className="bg-[#d9ebf7] border-y border-dotted border-slate-500 px-3 py-2 text-center text-xs leading-snug text-slate-900">
            <p>Saray Mahallesi 58. Cadde No: 17</p>
            <p>Kahramankazan / ANKARA</p>
            <p>Tel : 0312 395 96 48 Faks : 0312 395 96 47</p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end justify-between gap-3 pt-1">
          <h2 className="text-lg sm:text-xl font-extrabold tracking-wide text-[#00A4E4] uppercase">
            SEVKİYAT FİŞİ
          </h2>
          <div className="space-y-1.5 text-xs sm:text-sm text-slate-900 w-full sm:w-auto">
            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="font-semibold text-slate-700">Fiş No :</span>
              <span className="font-mono font-semibold text-slate-950">
                {dispatch.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="font-semibold text-slate-700">Tarih :</span>
              <span className="font-mono font-semibold text-slate-950">
                {formatDateTR(dispatch.created_at)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pb-1.5 border-b border-dotted border-slate-500 flex items-baseline gap-2 text-sm">
        <span className="font-bold text-slate-900 shrink-0">SAYIN :</span>
        <span className="font-semibold uppercase text-slate-950">
          {dispatch.customers?.name || "Silinmiş Müşteri"}
        </span>
      </div>

      <div className="mt-4 overflow-x-auto border border-slate-700 bg-white">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-neutral-200 border-b border-slate-700 text-[10px] sm:text-xs font-extrabold uppercase tracking-wide text-slate-950">
              <th className="w-[68px] sm:w-[105px] print:w-[105px] py-2 sm:py-2.5 px-1.5 sm:px-3 text-center border-r border-slate-700 leading-tight">
                TOPLAM
                <br />
                ADET
              </th>
              <th className="py-2 sm:py-2.5 px-2.5 sm:px-4 text-center border-r border-slate-700">
                PET ADI
              </th>
              <th className="w-[56px] sm:w-[86px] print:w-[86px] py-2 sm:py-2.5 px-1.5 sm:px-3 text-center border-r border-slate-700">
                PAKET
              </th>
              <th className="w-[58px] sm:w-[92px] print:w-[92px] py-2 sm:py-2.5 px-1.5 sm:px-3 text-center">
                ADET
              </th>
            </tr>
          </thead>
          <tbody>
            {dispatch.items.length > 0 ? (
              dispatch.items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-dotted border-slate-500 last:border-b-0"
                >
                  <td className="py-2 px-1.5 sm:px-3 text-center font-mono text-xs sm:text-sm font-semibold tabular-nums text-slate-950 bg-[#e6f2fa] border-r border-slate-700">
                    {formatNumber(item.quantity)}
                  </td>
                  <td className="py-2 px-2.5 sm:px-4 text-left text-xs sm:text-sm font-medium text-slate-950 border-r border-slate-700 break-words">
                    {item.products?.name || "---"}
                  </td>
                  <td className="py-2 px-1.5 sm:px-3 text-center font-mono text-xs sm:text-sm tabular-nums text-slate-950 border-r border-slate-700">
                    {formatNumber(item.package_count)}
                  </td>
                  <td className="py-2 px-1.5 sm:px-3 text-center font-mono text-xs sm:text-sm tabular-nums text-slate-950">
                    {formatNumber(item.units_per_package)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="py-6 px-4 text-center text-xs text-slate-500"
                >
                  Bu sevkiyata ait ürün kalemi bulunmuyor.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="bg-[#e6f2fa] border-t border-slate-700 font-bold text-slate-950">
              <td className="py-2 px-1.5 sm:px-3 text-center font-mono text-xs sm:text-sm tabular-nums border-r border-slate-700">
                {formatNumber(dispatch.total_quantity)}
              </td>
              <td className="py-2 px-2.5 sm:px-4 text-right text-[11px] sm:text-xs uppercase tracking-wider border-r border-slate-700">
                TOPLAM
              </td>
              <td className="py-2 px-1.5 sm:px-3 text-center font-mono text-xs sm:text-sm tabular-nums border-r border-slate-700">
                {formatNumber(dispatch.total_packages)}
              </td>
              <td className="py-2 px-1.5 sm:px-3" />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
