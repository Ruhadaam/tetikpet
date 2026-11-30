import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type StatusBadgeVariant =
  | "cobalt"
  | "cyan"
  | "emerald"
  | "danger"
  | "neutral"

const badgeStyles: Record<StatusBadgeVariant, string> = {
  cobalt:
    "bg-primary/10 text-primary border-primary/20 dark:bg-primary/15 dark:border-primary/30",
  cyan: "bg-[#00A4E4]/10 text-[#0284c7] border-[#00A4E4]/25 dark:text-[#38bdf8]",
  emerald:
    "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-400",
  danger:
    "bg-destructive/10 text-destructive border-destructive/20 dark:bg-destructive/15",
  neutral: "bg-muted text-muted-foreground border-border",
}

const dotStyles: Record<StatusBadgeVariant, string> = {
  cobalt: "bg-primary",
  cyan: "bg-[#00A4E4]",
  emerald: "bg-emerald-500",
  danger: "bg-destructive",
  neutral: "bg-muted-foreground",
}

export function StatusBadge({
  variant = "neutral",
  dot = false,
  icon,
  mono = false,
  className,
  children,
}: {
  variant?: StatusBadgeVariant
  dot?: boolean
  icon?: ReactNode
  mono?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight",
        badgeStyles[variant],
        mono && "font-mono tabular-nums",
        className
      )}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotStyles[variant])}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  )
}
