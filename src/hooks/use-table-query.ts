"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import type { PaginatedResponse, SortDirection } from "@/types"

const REFRESH_EVENT = "tetikpet:refresh-tables"

export function dispatchTableRefresh() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(REFRESH_EVENT))
  }
}

export interface UseTableQueryOptions<
  TItem,
  TFilters extends Record<string, string>,
  TMeta = Record<string, number>,
> {
  endpoint: string
  initialData: PaginatedResponse<TItem, TMeta>
  initialFilters: TFilters
  defaultSortBy: string
  defaultSortDir?: SortDirection
}

export function useTableQuery<
  TItem,
  TFilters extends Record<string, string>,
  TMeta = Record<string, number>,
>({
  endpoint,
  initialData,
  initialFilters,
  defaultSortBy,
  defaultSortDir = "asc",
}: UseTableQueryOptions<TItem, TFilters, TMeta>) {
  const [data, setData] = useState<PaginatedResponse<TItem, TMeta>>(initialData)
  const [page, setPageState] = useState<number>(initialData.page || 1)
  const [pageSize, setPageSizeState] = useState<number>(initialData.pageSize || 10)
  const [sortBy, setSortBy] = useState<string>(defaultSortBy)
  const [sortDir, setSortDir] = useState<SortDirection>(defaultSortDir)
  const [search, setSearchState] = useState<string>("")
  const [debouncedSearch, setDebouncedSearch] = useState<string>("")
  const [filters, setFilters] = useState<TFilters>(initialFilters)
  const [loading, setLoading] = useState<boolean>(false)

  const [defaultFilters] = useState<TFilters>(initialFilters)
  const prevSearchRef = useRef("")
  const hasMountedRef = useRef(false)
  const lastInitialDataRef = useRef(initialData)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (prevSearchRef.current === search) return
    const timer = setTimeout(() => {
      prevSearchRef.current = search
      setDebouncedSearch(search)
      setPageState(1)
    }, 250)
    return () => clearTimeout(timer)
  }, [search])

  const fetchFromEndpoint = useCallback(async () => {
    const controller = new AbortController()
    abortControllerRef.current?.abort()
    abortControllerRef.current = controller

    const params = new URLSearchParams()
    params.set("page", String(page))
    params.set("pageSize", String(pageSize))
    params.set("sortBy", sortBy)
    params.set("sortDir", sortDir)
    if (debouncedSearch.trim() !== "") {
      params.set("search", debouncedSearch.trim())
    }
    for (const [key, val] of Object.entries(filters)) {
      if (val && val !== "ALL") {
        params.set(key, val)
      }
    }

    setLoading(true)
    try {
      const response = await fetch(`${endpoint}?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      })
      if (!response.ok) {
        throw new Error("Tablo verileri yüklenemedi.")
      }
      const nextData = (await response.json()) as PaginatedResponse<TItem, TMeta>
      if (abortControllerRef.current === controller) {
        setData(nextData)
        if (nextData.page && nextData.page !== page) {
          setPageState(nextData.page)
        }
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return
      }
      console.error("useTableQuery fetch error:", error)
      toast.error(
        error instanceof Error ? error.message : "Tablo verileri alınırken hata oluştu."
      )
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false)
      }
    }
  }, [endpoint, page, pageSize, sortBy, sortDir, debouncedSearch, filters])

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }
    void fetchFromEndpoint()
  }, [fetchFromEndpoint])

  useEffect(() => {
    if (lastInitialDataRef.current !== initialData) {
      lastInitialDataRef.current = initialData
      void fetchFromEndpoint()
    }
  }, [initialData, fetchFromEndpoint])

  useEffect(() => {
    const handleRefresh = () => {
      void fetchFromEndpoint()
    }
    window.addEventListener(REFRESH_EVENT, handleRefresh)
    return () => {
      window.removeEventListener(REFRESH_EVENT, handleRefresh)
      abortControllerRef.current?.abort()
    }
  }, [fetchFromEndpoint])

  const setSearch = useCallback((value: string) => {
    setSearchState(value)
  }, [])

  const setFilter = useCallback(<K extends keyof TFilters>(key: K, value: TFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPageState(1)
  }, [])

  const resetFilters = useCallback(() => {
    prevSearchRef.current = ""
    setSearchState("")
    setDebouncedSearch("")
    setFilters(defaultFilters)
    setPageState(1)
  }, [defaultFilters])

  const toggleSort = useCallback(
    (key: string) => {
      if (sortBy === key) {
        setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))
      } else {
        setSortBy(key)
        setSortDir(key === "created_at" || key === "quantity" ? "desc" : "asc")
      }
      setPageState(1)
    },
    [sortBy]
  )

  const setPage = useCallback((nextPage: number) => {
    setPageState(Math.max(1, nextPage))
  }, [])

  const setPageSize = useCallback((nextSize: number) => {
    setPageSizeState(nextSize)
    setPageState(1)
  }, [])

  const hasActiveFilters = useMemo(() => {
    if (search.trim() !== "") return true
    return Object.entries(filters).some(
      ([k, v]) => v !== defaultFilters[k]
    )
  }, [search, filters, defaultFilters])

  return {
    items: data.items,
    totalCount: data.totalCount,
    page: data.page || page,
    pageSize: data.pageSize || pageSize,
    totalPages: data.totalPages,
    meta: data.meta,
    loading,
    search,
    setSearch,
    filters,
    setFilter,
    resetFilters,
    sortBy,
    sortDir,
    toggleSort,
    setPage,
    setPageSize,
    refetch: fetchFromEndpoint,
    hasActiveFilters,
  }
}
