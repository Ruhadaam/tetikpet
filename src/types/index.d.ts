export type Role = 'ADMIN' | 'WORKER';
export type ProductionEntryType = 'production' | 'stock_in';
export type SortDirection = 'asc' | 'desc';

export interface PaginatedResponse<T, M = Record<string, number>> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  meta?: M;
}

export interface GroupedRecipe {
  product: RecipeProductSummary;
  items: ProductRecipeItem[];
  maxProducible: number;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  created_at: string;
}

export interface Machine {
  id: string;
  name: string;
  created_at: string;
}

export type MachineOption = Pick<Machine, 'id' | 'name'>;

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string | null;
  stock_quantity: number;
  created_at: string;
  updated_at: string;
}

export type ProductOption = Pick<Product, 'id' | 'sku' | 'name' | 'category' | 'stock_quantity'>;

export interface ProductCategory {
  id: string;
  name: string;
  is_system: boolean;
  created_at: string;
}

export interface RecipeProductSummary {
  id: string;
  sku: string;
  name: string;
  category: string | null;
  stock_quantity: number;
}

export interface ProductRecipeItem {
  id: string;
  product_id: string;
  material_id: string;
  quantity_per_unit: number;
  created_at: string;
  product: RecipeProductSummary | null;
  material: RecipeProductSummary | null;
}

export interface Production {
  id: string;
  type: ProductionEntryType;
  product_id: string;
  machine_id: string | null;
  quantity: number;
  created_by: string | null;
  created_at: string;
  products?: { sku: string; name: string } | null;
  machines?: { name: string } | null;
}

export interface ProductionWithRelations {
  id: string;
  type: ProductionEntryType;
  product_id: string;
  machine_id: string | null;
  quantity: number;
  created_at: string;
  products: { sku: string; name: string } | null;
  machines: { name: string } | null;
}

export interface DispatchItem {
  id: string;
  slip_id: string | null;
  product_id: string;
  customer_id: string;
  package_count: number;
  units_per_package: number;
  quantity: number;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  products?: { sku: string; name: string } | null;
}

export interface DispatchItemWithProduct {
  id: string;
  slip_id: string | null;
  product_id: string;
  package_count: number;
  units_per_package: number;
  quantity: number;
  sort_order: number;
  created_at: string;
  products: { sku: string; name: string } | null;
}

export interface Dispatch {
  id: string;
  customer_id: string;
  created_by: string | null;
  created_at: string;
  customers?: { name: string; phone: string | null } | null;
  dispatches?: DispatchItem[];
}

export interface DispatchWithRelations {
  id: string;
  customer_id: string;
  created_at: string;
  customers: { name: string; phone: string | null } | null;
  items: DispatchItemWithProduct[];
  total_packages: number;
  total_quantity: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  created_at: string;
}

export type CustomerOption = Pick<Customer, 'id' | 'name'>;

export interface DashboardData {
  machineCount: number;
  productCount: number;
  lowStockCount: number;
  todayProductionTotal: number;
  recentProductions: ProductionWithRelations[];
}
