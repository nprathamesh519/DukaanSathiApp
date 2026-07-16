-- ============ EXPENSES (owner only) ============
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  category text not null, -- 'Rent', 'Electricity', 'Gas', 'Internet', etc.
  amount numeric not null,
  note text,
  date date not null default current_date,
  created_at timestamptz not null default now()
);
create index expenses_shop_idx on public.expenses(shop_id);
grant select, insert, update, delete on public.expenses to authenticated;
grant all on public.expenses to service_role;
alter table public.expenses enable row level security;
create policy "owner manage expenses" on public.expenses for all to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));

-- ============ PUBLIC NOTIFICATIONS (guest features) ============
grant insert on public.notifications_log to anon;
create policy "anyone can insert notifications" on public.notifications_log for insert to anon with check (true);
