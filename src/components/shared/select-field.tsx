"use client"

import { useMemo, type ReactNode } from "react"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/custom/searchable-select"
import { formatNumber } from "@/lib/utils"

export interface SelectFieldItem {
  id: string
  name: string
  sku?: string
  category?: string | null
  stock?: number
}

interface SelectFieldProps {
  label: string
  icon: ReactNode
  value: string
  onValueChange: (value: string) => void
  placeholder: string
  searchPlaceholder?: string
  items: SelectFieldItem[]
  disabled?: boolean
}

export function SelectField({
  label,
  icon,
  value,
  onValueChange,
  placeholder,
  searchPlaceholder = "Ara...",
  items,
  disabled = false,
}: SelectFieldProps) {
  const options = useMemo<SearchableSelectOption[]>(
    () =>
      items.map((item) => {
        const hasSublabel = Boolean(
          item.sku || item.category || item.stock !== undefined
        )
        return {
          value: item.id,
          label: item.name,
          searchText: [item.category, item.sku].filter(Boolean).join(" "),
          sublabel: hasSublabel ? (
            <>
              {item.sku && <span className="font-mono">{item.sku}</span>}
              {item.category && (
                <>
                  {item.sku && <span className="opacity-40">•</span>}
                  <span>{item.category}</span>
                </>
              )}
              {item.stock !== undefined && (
                <>
                  {(item.sku || item.category) && (
                    <span className="opacity-40">•</span>
                  )}
                  <span className="tabular-nums">
                    Stok: {formatNumber(item.stock)}
                  </span>
                </>
              )}
            </>
          ) : undefined,
        }
      }),
    [items]
  )

  return (
    <div className="space-y-1.5 w-full">
      <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5 uppercase tracking-[0.08em]">
        {icon} {label}
      </label>
      <SearchableSelect
        value={value}
        onValueChange={onValueChange}
        options={options}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        disabled={disabled}
      />
    </div>
  )
}
