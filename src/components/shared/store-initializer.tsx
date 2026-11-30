"use client"

import type { Customer, Dispatch, Machine, Product, Production } from "@/types"

export function StoreInitializer(_props: {
  machines?: Machine[]
  products?: Product[]
  productions?: Production[]
  dispatches?: Dispatch[]
  customers?: Customer[]
}) {
  return null
}
