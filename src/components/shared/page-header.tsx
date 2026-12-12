import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: string
  eyebrow?: string
  children?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  eyebrow,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between mb-5 sm:mb-7 pb-4 sm:pb-5 border-b border-border/70",
        className
      )}
    >
      <div className="space-y-1.5">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary/80">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-cyan)]" />
            <span>{eyebrow}</span>
          </div>
        )}
        <h1 className="font-heading text-2xl sm:text-[30px] font-bold tracking-[-0.028em] leading-[1.15] text-foreground">
          {title}
        </h1>
        {description && (
          <p className="text-muted-foreground text-sm sm:text-[15px] leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto [&>*]:w-full sm:[&>*]:w-auto shrink-0">
          {children}
        </div>
      )}
    </div>
  )
}
