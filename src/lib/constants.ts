export const APP_NAME = 'Tetikpet Üretim Takip'
export const APP_DESCRIPTION = 'Üretim ve Stok Takip Sistemi'

export const ROLES = {
  ADMIN: 'ADMIN',
  WORKER: 'WORKER',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export const SYSTEM_CATEGORIES = ['Preform'] as const

export function normalizeCategoryName(value?: string | null): string | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  const systemMatch = SYSTEM_CATEGORIES.find(
    (cat) => cat.toLocaleLowerCase('tr-TR') === trimmed.toLocaleLowerCase('tr-TR')
  )
  return systemMatch ?? trimmed
}

export function isSystemCategory(value?: string | null): boolean {
  if (!value) return false
  const normalized = value.trim().toLocaleLowerCase('tr-TR')
  return SYSTEM_CATEGORIES.some(
    (cat) => cat.toLocaleLowerCase('tr-TR') === normalized
  )
}
