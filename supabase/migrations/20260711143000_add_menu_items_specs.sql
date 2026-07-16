-- Add columns to menu_items for complete POS menu features
alter table public.menu_items
  add column if not exists cost_price numeric,
  add column if not exists discount_price numeric,
  add column if not exists gst_percent numeric,
  add column if not exists preparation_time integer, -- in minutes
  add column if not exists is_jain boolean default false,
  add column if not exists calories integer;
