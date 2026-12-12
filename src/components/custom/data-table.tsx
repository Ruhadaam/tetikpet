"use client"

import type { ReactNode } from "react"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { cn, formatNumber } from "@/lib/utils"
import type { SortDirection } from "@/types"

type Align = "left" | "center" | "right"

const alignClass: Record<Align, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
}

export function DataTable({
  title,
  subtitle,
  badge,
  toolbar,
  footer,
  loading = false,
  mobileContent,
  children,
  className,
}: {
  title?: string
  subtitle?: string
  badge?: ReactNode
  toolbar?: ReactNode
  footer?: ReactNode
  loading?: boolean
  mobileContent?: ReactNode
  children: ReactNode
  className?: string
}) {
  const hasTopBar = Boolean(title || subtitle || badge || toolbar)

  return (
    <section
      className={cn(
        "surface-card rounded-2xl overflow-hidden relative",
        className
      )}
    >
      {loading && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-primary/70 animate-pulse"
        />
      )}

      {hasTopBar && (
        <div className="border-b border-border/75 bg-gradient-to-b from-card to-muted/25 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
          {(title || subtitle || badge) && (
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                {title && (
                  <h2 className="font-heading text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                    {title}
                  </h2>
                )}
                {badge}
              </div>
              {subtitle && (
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              )}
            </div>
          )}
          {toolbar && (
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
              {toolbar}
            </div>
          )}
        </div>
      )}

      {mobileContent ? (
        <>
          <div className="md:hidden divide-y divide-border/60 list-rows-animate">
            {mobileContent}
          </div>
          <div className="hidden md:block w-full overflow-x-auto overflow-y-hidden">
            <table className="w-full border-collapse text-left text-sm">
              {children}
            </table>
          </div>
        </>
      ) : (
        <div className="w-full overflow-x-auto overflow-y-hidden">
          <table className="w-full border-collapse text-left text-sm">
            {children}
          </table>
        </div>
      )}

      {footer && (
        <div className="border-t border-border/70 bg-muted/25 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          {footer}
        </div>
      )}
    </section>
  )
}

export function DataTableHead({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <thead className={cn("bg-muted/45 border-b border-border/80", className)}>
      <tr>{children}</tr>
    </thead>
  )
}

export function DataTableHeadCell({
  children,
  align = "left",
  className,
}: {
  children: ReactNode
  align?: Align
  className?: string
}) {
  return (
    <th
      scope="col"
      className={cn(
        "py-3.5 px-3.5 sm:px-5 first:pl-4 sm:first:pl-6 last:pr-4 sm:last:pr-6 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground whitespace-nowrap",
        alignClass[align],
        className
      )}
    >
      {children}
    </th>
  )
}

export function DataTableSortableHeadCell({
  children,
  sortKey,
  currentSortBy,
  currentSortDir,
  onSort,
  align = "left",
  className,
}: {
  children: ReactNode
  sortKey: string
  currentSortBy: string
  currentSortDir: SortDirection
  onSort: (key: string) => void
  align?: Align
  className?: string
}) {
  const isActive = currentSortBy === sortKey
  const flexJustify =
    align === "right"
      ? "justify-end"
      : align === "center"
        ? "justify-center"
        : "justify-start"

  return (
    <th
      scope="col"
      aria-sort={
        isActive
          ? currentSortDir === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className={cn(
        "py-3 px-3.5 sm:px-5 first:pl-4 sm:first:pl-6 last:pr-4 sm:last:pr-6 text-[11px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap",
        alignClass[align],
        className
      )}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "inline-flex items-center gap-1.5 w-full rounded-md py-0.5 transition-colors cursor-pointer select-none",
          flexJustify,
          isActive
            ? "text-primary font-bold"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <span>{children}</span>
        {isActive ? (
          currentSortDir === "asc" ? (
            <ArrowUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 shrink-0" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-55 shrink-0" />
        )}
      </button>
    </th>
  )
}

export function DataTableBody({
  children,
  animated = true,
  className,
}: {
  children: ReactNode
  animated?: boolean
  className?: string
}) {
  return (
    <tbody
      className={cn(
        "divide-y divide-border/60",
        animated && "table-rows-animate",
        className
      )}
    >
      {children}
    </tbody>
  )
}

export function DataTableRow({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <tr
      className={cn(
        "group transition-colors duration-150 hover:bg-primary/[0.03]",
        className
      )}
    >
      {children}
    </tr>
  )
}

export function DataTableCell({
  children,
  align = "left",
  className,
}: {
  children: ReactNode
  align?: Align
  className?: string
}) {
  return (
    <td
      className={cn(
        "py-4 px-3.5 sm:px-5 first:pl-4 sm:first:pl-6 last:pr-4 sm:last:pr-6 align-middle whitespace-nowrap",
        alignClass[align],
        className
      )}
    >
      {children}
    </td>
  )
}

export function DataTableEmpty({
  colSpan,
  icon,
  title,
  description,
}: {
  colSpan: number
  icon?: ReactNode
  title: string
  description?: string
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-6 py-14 text-center">
        <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
          {icon && (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/80 bg-muted/40 text-muted-foreground">
              {icon}
            </div>
          )}
          <p className="text-sm font-semibold text-foreground">{title}</p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </td>
    </tr>
  )
}

export function DataTableMobileEmpty({
  icon,
  title,
  description,
}: {
  icon?: ReactNode
  title: string
  description?: string
}) {
  return (
    <div className="px-5 py-12 text-center">
      <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
        {icon && (
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/80 bg-muted/40 text-muted-foreground">
            {icon}
          </div>
        )}
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  )
}

function buildPageNumbers(
  current: number,
  total: number
): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1)
  }

  const pages: (number | "ellipsis")[] = [1]
  if (current > 3) {
    pages.push("ellipsis")
  }

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let p = start; p <= end; p++) {
    pages.push(p)
  }

  if (current < total - 2) {
    pages.push("ellipsis")
  }
  pages.push(total)
  return pages
}

export function DataTablePagination({
  page,
  pageSize,
  totalCount,
  totalPages,
  onPageChange,
  onPageSizeChange,
  loading = false,
  extra,
}: {
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  onPageChange: (nextPage: number) => void
  onPageSizeChange: (nextSize: number) => void
  loading?: boolean
  extra?: ReactNode
}) {
  const start = totalCount > 0 ? (page - 1) * pageSize + 1 : 0
  const end = totalCount > 0 ? Math.min(page * pageSize, totalCount) : 0
  const pages = buildPageNumbers(page, totalPages)

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>
          {totalCount > 0 ? (
            <>
              <strong className="font-mono text-foreground">
                {formatNumber(start)}–{formatNumber(end)}
              </strong>{" "}
              / {formatNumber(totalCount)} kayıt
            </>
          ) : (
            "0 kayıt"
          )}
        </span>
        {extra && (
          <>
            <span className="text-border">•</span>
            <span>{extra}</span>
          </>
        )}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
        <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground mr-1">
          <select
            aria-label="Sayfa boyutu"
            value={pageSize}
            disabled={loading}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-9 sm:h-8 rounded-lg border border-border/90 bg-background px-2 font-mono text-xs font-semibold text-foreground focus:outline-none focus:border-primary/60 cursor-pointer disabled:opacity-50"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="hidden sm:inline">/ sayfa</span>
        </div>

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            aria-label="Önceki sayfa"
            disabled={loading || page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="btn-motion inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="sm:hidden inline-flex items-center px-2.5 h-9 rounded-lg border border-border/80 bg-background font-mono text-xs font-semibold text-foreground tabular-nums">
            {totalPages > 0 ? `${page} / ${totalPages}` : "0 / 0"}
          </span>

          {pages.map((item, idx) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="hidden sm:inline px-1.5 text-xs text-muted-foreground select-none"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                disabled={loading}
                aria-current={item === page ? "page" : undefined}
                onClick={() => onPageChange(item)}
                className={cn(
                  "btn-motion hidden sm:inline-flex h-8 min-w-8 px-2 items-center justify-center rounded-lg text-xs font-mono font-semibold cursor-pointer disabled:opacity-60",
                  item === page
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:border-primary/40"
                )}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            aria-label="Sonraki sayfa"
            disabled={loading || totalPages === 0 || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="btn-motion inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
