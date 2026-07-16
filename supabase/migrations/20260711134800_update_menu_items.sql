-- Add missing columns for complete menu details
alter table public.menu_items
  add column if not exists description text,
  add column if not exists is_veg boolean default true,
  add column if not exists spicy_level text default 'medium'; -- 'mild', 'medium', 'spicy'
