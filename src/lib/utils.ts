import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

const numberFormatter = new Intl.NumberFormat("tr-TR")

const dateFormatterTR = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

const timeFormatterTR = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  hour: "2-digit",
  minute: "2-digit",
})

const isoDateFormatterTR = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Istanbul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value: number | string) {
  const num = typeof value === "string" ? parseFloat(value) : value
  if (Number.isNaN(num)) return "0"
  return numberFormatter.format(num)
}

export function formatDateTR(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "---"
  return dateFormatterTR.format(date)
}

export function formatTimeTR(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "--:--"
  return timeFormatterTR.format(date)
}

/**
 * Returns the ISO timestamp for 00:00:00 in Europe/Istanbul (fixed UTC+3).
 */
export function getTurkeyStartOfDayISO(date = new Date()): string {
  return `${isoDateFormatterTR.format(date)}T00:00:00+03:00`
}
