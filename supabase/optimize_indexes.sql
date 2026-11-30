-- Tetikpet Supabase Performance Indexes
-- Run this script once in the Supabase SQL Editor.

CREATE INDEX IF NOT EXISTS idx_productions_created_at_desc
  ON public.productions (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_productions_product_id
  ON public.productions (product_id);

CREATE INDEX IF NOT EXISTS idx_productions_machine_id
  ON public.productions (machine_id);

CREATE INDEX IF NOT EXISTS idx_dispatches_created_at_desc
  ON public.dispatches (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_dispatches_product_id
  ON public.dispatches (product_id);

CREATE INDEX IF NOT EXISTS idx_dispatches_customer_id
  ON public.dispatches (customer_id);

CREATE INDEX IF NOT EXISTS idx_products_name
  ON public.products (name);

CREATE INDEX IF NOT EXISTS idx_products_category
  ON public.products (category)
  WHERE category IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_products_stock_quantity
  ON public.products (stock_quantity);

CREATE INDEX IF NOT EXISTS idx_machines_name
  ON public.machines (name);

CREATE INDEX IF NOT EXISTS idx_customers_name
  ON public.customers (name);
