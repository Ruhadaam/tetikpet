"use client"

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react"
import { Check, ChevronDown, Search, X } from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface SearchableSelectOption {
  value: string
  label: string
  searchText?: string
  sublabel?: ReactNode
  badge?: ReactNode
  icon?: ReactNode
}

export interface SearchableSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: SearchableSelectOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  leadingIcon?: ReactNode
  disabled?: boolean
  size?: "default" | "toolbar"
  triggerClassName?: string
  contentClassName?: string
}

export function SearchableSelect({
  value,
  onValueChange,
  options,
  placeholder = "Seçiniz...",
  searchPlaceholder = "Ara...",
  emptyText = "Sonuç bulunamadı",
  leadingIcon,
  disabled = false,
  size = "default",
  triggerClassName,
  contentClassName,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const listboxId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  )

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR")
    if (!q) return options
    return options.filter((opt) => {
      const target = `${opt.label} ${opt.searchText ?? ""}`.toLocaleLowerCase(
        "tr-TR"
      )
      return target.includes(q)
    })
  }, [options, query])

  function handleOpenChange(nextOpen: boolean) {
    if (disabled) return
    setOpen(nextOpen)
    if (!nextOpen) {
      setQuery("")
      setHighlightedIndex(0)
    } else {
      const selectedIdx = options.findIndex((opt) => opt.value === value)
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0)
    }
  }

  useEffect(() => {
    if (!open) return
    if (!window.matchMedia("(pointer: fine)").matches) return
    const timer = requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
    return () => cancelAnimationFrame(timer)
  }, [open])

  function selectOption(optionValue: string) {
    onValueChange(optionValue)
    setOpen(false)
    setQuery("")
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0 ? (prev + 1) % filteredOptions.length : 0
      )
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : 0
      )
    } else if (e.key === "Enter") {
      e.preventDefault()
      const target = filteredOptions[highlightedIndex]
      if (target) {
        selectOption(target.value)
      }
    } else if (e.key === "Escape") {
      e.preventDefault()
      setOpen(false)
    }
  }

  const isToolbar = size === "toolbar"

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          disabled={disabled}
          className={cn(
            "flex w-full items-center justify-between gap-2 text-left transition-colors outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
            isToolbar
              ? "h-10 rounded-xl border border-border/90 bg-background/90 px-3.5 text-sm font-medium hover:border-primary/40 focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15"
              : "h-11 rounded-lg border border-input bg-background px-3.5 py-2 text-sm font-medium hover:border-primary/40 focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-primary/15",
            triggerClassName
          )}
        >
          <span className="flex items-center gap-2 min-w-0 flex-1">
            {leadingIcon && (
              <span className="text-muted-foreground shrink-0">
                {leadingIcon}
              </span>
            )}
            {selectedOption ? (
              <span className="inline-flex items-center gap-1.5 min-w-0 truncate text-foreground">
                {selectedOption.icon && (
                  <span className="shrink-0">{selectedOption.icon}</span>
                )}
                <span className="truncate">{selectedOption.label}</span>
              </span>
            ) : (
              <span className="truncate text-muted-foreground">
                {placeholder}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-150",
              open && "rotate-180"
            )}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className={cn(
          "w-(--radix-popover-trigger-width) min-w-[min(240px,calc(100vw-1.5rem))] max-w-[calc(100vw-1.5rem)] p-1.5 rounded-xl border border-border bg-popover shadow-xl",
          contentClassName
        )}
      >
        <div className="relative flex items-center border-b border-border/70 pb-1.5 mb-1">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setHighlightedIndex(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder={searchPlaceholder}
            className="h-8 w-full rounded-lg bg-muted/40 pl-8 pr-7 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-muted/60"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setHighlightedIndex(0)
                inputRef.current?.focus()
              }}
              aria-label="Aramayı temizle"
              className="absolute right-2 rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          id={listboxId}
          role="listbox"
          ref={listRef}
          onWheel={(e) => e.stopPropagation()}
          className="max-h-[min(15rem,40dvh)] overflow-y-auto overscroll-contain space-y-0.5 pr-0.5"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt, idx) => {
              const isSelected = opt.value === value
              const isHighlighted = idx === highlightedIndex
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => selectOption(opt.value)}
                  className={cn(
                    "w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2.5 sm:py-2 text-left text-sm transition-colors cursor-pointer",
                    isSelected
                      ? "bg-primary/10 text-primary"
                      : isHighlighted
                        ? "bg-muted/70 text-foreground"
                        : "text-foreground hover:bg-muted/60"
                  )}
                >
                  <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-sm min-w-0">
                      {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {opt.sublabel && (
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium truncate">
                        {opt.sublabel}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.badge}
                    {isSelected && <Check className="h-4 w-4 text-primary shrink-0" />}
                  </div>
                </button>
              )
            })
          ) : (
            <div className="px-3 py-6 text-center text-xs text-muted-foreground">
              {emptyText}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
