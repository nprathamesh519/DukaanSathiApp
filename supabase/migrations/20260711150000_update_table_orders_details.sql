-- Alter table_orders to support customer details and notes on active tickets
alter table public.table_orders
  add column if not exists customer_name text,
  add column if not exists customer_phone text,
  add column if not exists guests_count integer default 2,
  add column if not exists special_notes text;
