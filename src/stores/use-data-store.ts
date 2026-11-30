import { create } from "zustand"
import type { Customer, Dispatch, Machine, Product, Production } from "@/types"

interface DataState {
  machines: Machine[]
  products: Product[]
  productions: Production[]
  dispatches: Dispatch[]
  customers: Customer[]
  setMachines: (machines: Machine[]) => void
  setProducts: (products: Product[]) => void
  setProductions: (productions: Production[]) => void
  setDispatches: (dispatches: Dispatch[]) => void
  setCustomers: (customers: Customer[]) => void
}

export const useDataStore = create<DataState>((set) => ({
  machines: [],
  products: [],
  productions: [],
  dispatches: [],
  customers: [],
  setMachines: (machines) => set({ machines }),
  setProducts: (products) => set({ products }),
  setProductions: (productions) => set({ productions }),
  setDispatches: (dispatches) => set({ dispatches }),
  setCustomers: (customers) => set({ customers }),
}))
