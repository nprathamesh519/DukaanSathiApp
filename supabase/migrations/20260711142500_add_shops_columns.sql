-- Add columns to shops for detailed setup wizard
alter table public.shops
  add column if not exists restaurant_type text,
  add column if not exists gst_number text,
  add column if not exists fssai_number text,
  add column if not exists address text,
  add column if not exists area text,
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists pincode text,
  add column if not exists google_maps_location text,
  add column if not exists opening_time text,
  add column if not exists closing_time text,
  add column if not exists default_language text,
  add column if not exists currency text default '₹',
  add column if not exists timezone text default 'Asia/Kolkata';
