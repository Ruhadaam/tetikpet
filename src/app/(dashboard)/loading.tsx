export default function DashboardLoading() {
  const rowWidths = [
    ["w-44", "w-20", "w-24", "w-14", "w-8"],
    ["w-36", "w-24", "w-28", "w-14", "w-8"],
    ["w-52", "w-20", "w-20", "w-14", "w-8"],
    ["w-40", "w-16", "w-24", "w-14", "w-8"],
    ["w-48", "w-24", "w-24", "w-14", "w-8"],
    ["w-32", "w-20", "w-20", "w-14", "w-8"],
  ]

  return (
    <div className="space-y-7" aria-busy="true" aria-label="Yükleniyor">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between pb-5 border-b border-border/70">
        <div className="space-y-2">
          <div className="h-3 w-36 rounded skeleton-shimmer" />
          <div className="h-8 w-52 rounded-lg skeleton-shimmer" />
          <div className="h-4 w-80 max-w-full rounded-md skeleton-shimmer" />
        </div>
        <div className="h-11 w-40 rounded-xl skeleton-shimmer" />
      </div>

      <section className="surface-card rounded-2xl overflow-hidden">
        <div className="border-b border-border/75 bg-gradient-to-b from-card to-muted/25 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
          <div className="space-y-1.5">
            <div className="h-4 w-36 rounded skeleton-shimmer" />
            <div className="h-3 w-56 max-w-full rounded skeleton-shimmer" />
          </div>
          <div className="h-10 w-full sm:w-64 rounded-xl skeleton-shimmer" />
        </div>

        <div className="bg-muted/45 border-b border-border/80 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="h-3 w-24 rounded skeleton-shimmer" />
          <div className="hidden sm:block h-3 w-20 rounded skeleton-shimmer" />
          <div className="hidden sm:block h-3 w-24 rounded skeleton-shimmer" />
          <div className="h-3 w-16 rounded skeleton-shimmer" />
          <div className="h-3 w-14 rounded skeleton-shimmer" />
        </div>

        <div className="divide-y divide-border/60">
          {rowWidths.map((cols, idx) => (
            <div key={idx} className="flex items-center justify-between px-4 sm:px-6 py-4 gap-4">
              <div className={`h-4 rounded ${cols[0]} skeleton-shimmer`} />
              <div className={`hidden sm:block h-5 rounded-full ${cols[1]} skeleton-shimmer`} />
              <div className={`hidden sm:block h-5 rounded ${cols[2]} skeleton-shimmer`} />
              <div className={`h-5 rounded-full ${cols[3]} skeleton-shimmer`} />
              <div className={`h-7 rounded-lg ${cols[4]} skeleton-shimmer`} />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
