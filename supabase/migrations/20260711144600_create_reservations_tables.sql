-- Create reservations table
create table if not exists public.reservations (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  customer_name text not null,
  phone text not null,
  guests integer default 2 not null,
  reservation_date date not null,
  reservation_time time not null,
  status text default 'pending' not null -- pending, confirmed, cancelled, completed
);

-- Create offers / coupons table
create table if not exists public.offers (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  offer_name text not null,
  coupon_code text,
  discount_percent numeric default 0 not null,
  min_bill_amount numeric default 0 not null,
  status text default 'active' not null -- active, expired
);

-- Create customer feedback table
create table if not exists public.feedback (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  rating_food integer default 5 not null,
  rating_service integer default 5 not null,
  rating_cleanliness integer default 5 not null,
  comments text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.reservations enable row level security;
alter table public.offers enable row level security;
alter table public.feedback enable row level security;

-- Policies
create policy "anyone can manage reservations" on public.reservations for all to authenticated, anon using (true) with check (true);
create policy "anyone can manage offers" on public.offers for all to authenticated, anon using (true) with check (true);
create policy "anyone can manage feedback" on public.feedback for all to authenticated, anon using (true) with check (true);
