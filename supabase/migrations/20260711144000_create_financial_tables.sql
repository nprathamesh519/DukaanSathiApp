-- Create cash_sessions table for Shifts management
create table if not exists public.cash_sessions (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  opened_at timestamp with time zone default timezone('utc'::text, now()) not null,
  closed_at timestamp with time zone,
  opening_cash numeric default 0 not null,
  closing_cash numeric,
  actual_cash numeric,
  status text default 'open' not null -- open, closed
);

-- Enable RLS
alter table public.cash_sessions enable row level security;

-- Policies
create policy "anyone can manage cash_sessions" on public.cash_sessions for all to authenticated, anon using (true) with check (true);
