"use client"

import * as React from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

type ActionVariant = "primary" | "secondary" | "ghost" | "danger"
type ActionSize = "sm" | "md" | "lg"

const variantStyles: Record<ActionVariant, string> = {
  primary:
    "relative overflow-hidden bg-gradient-to-b from-[#2a4aa3] via-[#223a82] to-[#1a2e69] text-white border border-[#3a5ec2]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_20px_-6px_rgba(34,58,130,0.55)] hover:from-[#3054b5] hover:to-[#20387d] action-btn-sheen btn-motion btn-hover-lift",
  secondary:
    "bg-card text-foreground border border-border shadow-[0_1px_2px_rgba(15,23,42,0.05)] hover:border-primary/40 hover:bg-primary/[0.03] btn-motion",
  danger:
    "bg-gradient-to-b from-red-600 to-red-700 text-white border border-red-500/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_16px_-4px_rgba(220,38,38,0.45)] hover:from-red-500 hover:to-red-600 btn-motion btn-hover-lift",
  ghost:
    "text-muted-foreground hover:text-foreground hover:bg-muted/70 border border-transparent btn-motion",
}

const sizeStyles: Record<ActionSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-lg gap-2",
  md: "h-10 px-4 text-sm rounded-xl gap-2.5",
  lg: "h-11 px-5 text-sm rounded-xl gap-2.5",
}

function renderActionIcon(
  icon: React.ReactNode | undefined,
  loading: boolean,
  variant: ActionVariant
) {
  const showWell = variant === "primary" || variant === "danger"

  if (loading) {
    if (showWell) {
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/15 ring-1 ring-white/20">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        </span>
      )
    }
    return <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
  }

  if (!icon) return null

  if (showWell) {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/15 ring-1 ring-white/20">
        {icon}
      </span>
    )
  }

  return <span className="shrink-0">{icon}</span>
}

export interface ActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ActionVariant
  size?: ActionSize
  icon?: React.ReactNode
  loading?: boolean
}

export const ActionButton = React.forwardRef<HTMLButtonElement, ActionButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      icon,
      loading = false,
      disabled,
      type = "button",
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-semibold tracking-tight whitespace-nowrap cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-primary/25 disabled:pointer-events-none disabled:opacity-50",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {renderActionIcon(icon, loading, variant)}
        <span>{children}</span>
      </button>
    )
  }
)
ActionButton.displayName = "ActionButton"

export interface ActionLinkProps
  extends Omit<React.ComponentPropsWithoutRef<typeof Link>, "className"> {
  variant?: ActionVariant
  size?: ActionSize
  icon?: React.ReactNode
  className?: string
  children: React.ReactNode
}

export function ActionLink({
  variant = "primary",
  size = "md",
  icon,
  className,
  children,
  ...props
}: ActionLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex items-center justify-center font-semibold tracking-tight whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-primary/25",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {renderActionIcon(icon, false, variant)}
      <span>{children}</span>
    </Link>
  )
}
