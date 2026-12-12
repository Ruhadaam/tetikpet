import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  noPadding?: boolean
}

export function GlassCard({
  title,
  description,
  action,
  children,
  noPadding = false,
  className,
  ...props
}: GlassCardProps) {
  return (
    <Card
      className={cn(
        "surface-card rounded-xl py-0 gap-0 overflow-hidden ring-0 transition-shadow duration-200 hover:shadow-[0_2px_6px_oklch(0.20_0.04_260_/_0.05),0_14px_32px_-16px_oklch(0.20_0.04_260_/_0.16)]",
        className
      )}
      {...props}
    >
      {(title || description || action) && (
        <CardHeader className="border-b border-border/70 bg-muted/35 py-3.5 sm:py-4 px-4 sm:px-6 flex flex-row flex-wrap items-center justify-between gap-2 sm:gap-4 space-y-0">
          <div className="space-y-0.5">
            {title && (
              <CardTitle className="font-heading text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                {title}
              </CardTitle>
            )}
            {description && (
              <CardDescription className="text-xs text-muted-foreground">
                {description}
              </CardDescription>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </CardHeader>
      )}
      <CardContent className={cn(noPadding ? "p-0" : "p-4 sm:p-6")}>
        {children}
      </CardContent>
    </Card>
  )
}
