-- Create CRM tables for Customer Profiles, Credit Payments and Loyalty logs
create table if not exists public.customers (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text,
  address text,
  birthday date,
  anniversary date,
  notes text,
  loyalty_points integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for phone queries
create unique index if not exists customers_phone_shop_idx on public.customers (phone, shop_id);

-- Create credit_payments table
create table if not exists public.credit_payments (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  customer_phone text not null,
  amount_paid numeric not null,
  remaining_balance numeric not null,
  payment_mode text default 'Cash',
  received_by text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.customers enable row level security;
alter table public.credit_payments enable row level security;

-- Policies for anon/auth
create policy "anyone can read customers" on public.customers for select to authenticated, anon using (true);
create policy "anyone can insert customers" on public.customers for insert to authenticated, anon with check (true);
create policy "anyone can update customers" on public.customers for update to authenticated, anon using (true);
create policy "anyone can delete customers" on public.customers for delete to authenticated, anon using (true);

create policy "anyone can manage credit_payments" on public.credit_payments for all to authenticated, anon using (true) with check (true);
