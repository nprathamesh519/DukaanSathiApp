
-- ============ ENUMS ============
create type public.app_role as enum ('owner', 'waiter');

-- ============ HELPER: updated_at ============
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- ============ PROFILES ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text not null,
  preferred_language text not null default 'hi',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "profiles self read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profiles self upsert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles self update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

-- Auto-create profile on signup (uses phone from auth.users)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, phone, full_name)
  values (new.id, coalesce(new.phone, ''), coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ SHOPS ============
create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  shop_name text not null,
  whatsapp_number text,
  public_menu_slug text unique not null,
  trial_started_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.shops to anon; -- public menu needs slug lookup (safe columns only via views/queries)
grant select, insert, update, delete on public.shops to authenticated;
grant all on public.shops to service_role;
alter table public.shops enable row level security;
create trigger shops_updated_at before update on public.shops for each row execute function public.set_updated_at();

-- ============ SHOP MEMBERS ============
create table public.shop_members (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  invited_phone text, -- used when invite created before waiter has an account
  role app_role not null,
  staff_id uuid, -- FK added later after staff table
  invited_at timestamptz not null default now(),
  accepted_at timestamptz,
  is_active boolean not null default true,
  unique (shop_id, user_id)
);
create index shop_members_user_idx on public.shop_members(user_id);
create index shop_members_phone_idx on public.shop_members(invited_phone);
grant select, insert, update, delete on public.shop_members to authenticated;
grant all on public.shop_members to service_role;
alter table public.shop_members enable row level security;

-- ============ SECURITY DEFINER HELPERS (avoid RLS recursion) ============
create or replace function public.is_shop_member(_shop_id uuid, _role app_role default null)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.shop_members
    where shop_id = _shop_id
      and user_id = auth.uid()
      and is_active = true
      and accepted_at is not null
      and (_role is null or role = _role)
  )
$$;

create or replace function public.is_shop_owner(_shop_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_shop_member(_shop_id, 'owner'::app_role)
$$;

-- shop_members policies (now that helpers exist)
create policy "members can view their memberships" on public.shop_members for select to authenticated
  using (user_id = auth.uid() or public.is_shop_owner(shop_id));
create policy "owners manage members" on public.shop_members for insert to authenticated
  with check (public.is_shop_owner(shop_id));
create policy "owners update members" on public.shop_members for update to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));
create policy "owners delete members" on public.shop_members for delete to authenticated
  using (public.is_shop_owner(shop_id));
-- Waiter accepts their own invite: allow update of accepted_at on rows matching auth.uid or their phone
create policy "waiter accepts own invite" on public.shop_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- shops policies
create policy "anyone can read shop by slug" on public.shops for select to anon using (true);
create policy "members read own shop" on public.shops for select to authenticated
  using (public.is_shop_member(id));
create policy "owners read own shop" on public.shops for select to authenticated
  using (owner_id = auth.uid());
create policy "owner creates shop" on public.shops for insert to authenticated
  with check (owner_id = auth.uid());
create policy "owner updates shop" on public.shops for update to authenticated
  using (public.is_shop_owner(id)) with check (public.is_shop_owner(id));
create policy "owner deletes shop" on public.shops for delete to authenticated
  using (public.is_shop_owner(id));

-- Auto-add owner as shop_member on shop insert
create or replace function public.handle_new_shop()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.shop_members (shop_id, user_id, role, accepted_at)
  values (new.id, new.owner_id, 'owner', now())
  on conflict do nothing;
  return new;
end $$;
create trigger on_shop_created after insert on public.shops
  for each row execute function public.handle_new_shop();

-- ============ MENU ITEMS ============
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  item_name_en text not null,
  item_name_hi text,
  item_name_mr text,
  price numeric not null,
  category text,
  photo_url text,
  is_available boolean not null default true,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index menu_items_shop_idx on public.menu_items(shop_id);
grant select on public.menu_items to anon;
grant select, insert, update, delete on public.menu_items to authenticated;
grant all on public.menu_items to service_role;
alter table public.menu_items enable row level security;
create trigger menu_items_updated_at before update on public.menu_items for each row execute function public.set_updated_at();
create policy "public read active menu" on public.menu_items for select to anon
  using (is_active = true);
create policy "members read menu" on public.menu_items for select to authenticated
  using (public.is_shop_member(shop_id));
create policy "owner manages menu insert" on public.menu_items for insert to authenticated
  with check (public.is_shop_owner(shop_id));
create policy "owner manages menu update" on public.menu_items for update to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));
create policy "owner manages menu delete" on public.menu_items for delete to authenticated
  using (public.is_shop_owner(shop_id));

-- ============ TABLES ============
create table public.tables (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  table_number text not null,
  capacity integer,
  status text not null default 'available',
  created_at timestamptz not null default now()
);
create index tables_shop_idx on public.tables(shop_id);
grant select, insert, update, delete on public.tables to authenticated;
grant all on public.tables to service_role;
alter table public.tables enable row level security;
create policy "members read tables" on public.tables for select to authenticated
  using (public.is_shop_member(shop_id));
create policy "members update table status" on public.tables for update to authenticated
  using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));
create policy "owner adds tables" on public.tables for insert to authenticated
  with check (public.is_shop_owner(shop_id));
create policy "owner deletes tables" on public.tables for delete to authenticated
  using (public.is_shop_owner(shop_id));

-- ============ TABLE ORDERS ============
create table public.table_orders (
  id uuid primary key default gen_random_uuid(),
  table_id uuid not null references public.tables(id) on delete cascade,
  shop_id uuid not null references public.shops(id) on delete cascade,
  waiter_user_id uuid references public.profiles(id),
  status text not null default 'open',
  opened_at timestamptz not null default now(),
  closed_at timestamptz
);
create index table_orders_shop_idx on public.table_orders(shop_id);
create index table_orders_table_idx on public.table_orders(table_id);
grant select, insert, update, delete on public.table_orders to authenticated;
grant all on public.table_orders to service_role;
alter table public.table_orders enable row level security;
create policy "members read table_orders" on public.table_orders for select to authenticated
  using (public.is_shop_member(shop_id));
create policy "members create table_orders" on public.table_orders for insert to authenticated
  with check (public.is_shop_member(shop_id));
-- Members can update most fields, but only owners can mark completed
create policy "members update table_orders" on public.table_orders for update to authenticated
  using (public.is_shop_member(shop_id))
  with check (
    public.is_shop_member(shop_id) and (
      status <> 'completed' or public.is_shop_owner(shop_id)
    )
  );
create policy "owner deletes table_orders" on public.table_orders for delete to authenticated
  using (public.is_shop_owner(shop_id));

-- ============ TABLE ORDER ITEMS ============
create table public.table_order_items (
  id uuid primary key default gen_random_uuid(),
  table_order_id uuid not null references public.table_orders(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id),
  quantity integer not null,
  special_note text,
  status text not null default 'pending',
  added_by_user_id uuid references public.profiles(id),
  added_at timestamptz not null default now()
);
create index toi_order_idx on public.table_order_items(table_order_id);
grant select, insert, update, delete on public.table_order_items to authenticated;
grant all on public.table_order_items to service_role;
alter table public.table_order_items enable row level security;

create or replace function public.table_order_shop(_toid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select shop_id from public.table_orders where id = _toid
$$;

create policy "members read toi" on public.table_order_items for select to authenticated
  using (public.is_shop_member(public.table_order_shop(table_order_id)));
create policy "members insert toi" on public.table_order_items for insert to authenticated
  with check (public.is_shop_member(public.table_order_shop(table_order_id)));
create policy "members update toi" on public.table_order_items for update to authenticated
  using (public.is_shop_member(public.table_order_shop(table_order_id)))
  with check (public.is_shop_member(public.table_order_shop(table_order_id)));
create policy "owner delete toi" on public.table_order_items for delete to authenticated
  using (public.is_shop_owner(public.table_order_shop(table_order_id)));

-- ============ ORDERS (billing — owner only) ============
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  table_order_id uuid references public.table_orders(id),
  order_number integer not null,
  total_amount numeric not null,
  payment_mode text,
  customer_name text,
  customer_phone text,
  created_via text,
  created_by_user_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index orders_shop_idx on public.orders(shop_id);
grant select, insert, update, delete on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "owner read orders" on public.orders for select to authenticated
  using (public.is_shop_owner(shop_id));
create policy "owner write orders" on public.orders for insert to authenticated
  with check (public.is_shop_owner(shop_id));
create policy "owner update orders" on public.orders for update to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));
create policy "owner delete orders" on public.orders for delete to authenticated
  using (public.is_shop_owner(shop_id));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id),
  quantity integer not null,
  price_at_order numeric not null
);
grant select, insert, update, delete on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;

create or replace function public.order_shop(_oid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select shop_id from public.orders where id = _oid
$$;
create policy "owner read oi" on public.order_items for select to authenticated
  using (public.is_shop_owner(public.order_shop(order_id)));
create policy "owner write oi" on public.order_items for insert to authenticated
  with check (public.is_shop_owner(public.order_shop(order_id)));
create policy "owner update oi" on public.order_items for update to authenticated
  using (public.is_shop_owner(public.order_shop(order_id))) with check (public.is_shop_owner(public.order_shop(order_id)));
create policy "owner delete oi" on public.order_items for delete to authenticated
  using (public.is_shop_owner(public.order_shop(order_id)));

-- ============ CUSTOMER CREDIT (owner only) ============
create table public.customer_credit (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  customer_name text not null,
  customer_phone text,
  total_outstanding numeric not null default 0,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.customer_credit to authenticated;
grant all on public.customer_credit to service_role;
alter table public.customer_credit enable row level security;
create policy "owner all credit" on public.customer_credit for all to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));

create table public.credit_payments (
  id uuid primary key default gen_random_uuid(),
  customer_credit_id uuid not null references public.customer_credit(id) on delete cascade,
  amount_paid numeric not null,
  paid_at timestamptz not null default now()
);
grant select, insert, update, delete on public.credit_payments to authenticated;
grant all on public.credit_payments to service_role;
alter table public.credit_payments enable row level security;

create or replace function public.credit_shop(_cid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select shop_id from public.customer_credit where id = _cid
$$;
create policy "owner all credit_payments" on public.credit_payments for all to authenticated
  using (public.is_shop_owner(public.credit_shop(customer_credit_id)))
  with check (public.is_shop_owner(public.credit_shop(customer_credit_id)));

-- ============ STAFF (owner only) ============
create table public.staff (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  staff_name text not null,
  role text,
  monthly_salary numeric,
  phone text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.staff to authenticated;
grant all on public.staff to service_role;
alter table public.staff enable row level security;
create policy "owner all staff" on public.staff for all to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));

-- Now add the FK from shop_members.staff_id
alter table public.shop_members
  add constraint shop_members_staff_fk foreign key (staff_id) references public.staff(id) on delete set null;

create table public.staff_attendance (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  date date not null,
  status text,
  unique (staff_id, date)
);
grant select, insert, update, delete on public.staff_attendance to authenticated;
grant all on public.staff_attendance to service_role;
alter table public.staff_attendance enable row level security;

create or replace function public.staff_shop(_sid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select shop_id from public.staff where id = _sid
$$;
create policy "owner all attendance" on public.staff_attendance for all to authenticated
  using (public.is_shop_owner(public.staff_shop(staff_id)))
  with check (public.is_shop_owner(public.staff_shop(staff_id)));

create table public.staff_advances (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  amount numeric not null,
  note text,
  given_at timestamptz not null default now()
);
grant select, insert, update, delete on public.staff_advances to authenticated;
grant all on public.staff_advances to service_role;
alter table public.staff_advances enable row level security;
create policy "owner all advances" on public.staff_advances for all to authenticated
  using (public.is_shop_owner(public.staff_shop(staff_id)))
  with check (public.is_shop_owner(public.staff_shop(staff_id)));

-- ============ VENDORS (owner only) ============
create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  vendor_name text not null,
  vendor_type text,
  phone text,
  total_outstanding numeric not null default 0,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.vendors to authenticated;
grant all on public.vendors to service_role;
alter table public.vendors enable row level security;
create policy "owner all vendors" on public.vendors for all to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));

create table public.vendor_transactions (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  type text,
  amount numeric not null,
  note text,
  transaction_date date not null default current_date
);
grant select, insert, update, delete on public.vendor_transactions to authenticated;
grant all on public.vendor_transactions to service_role;
alter table public.vendor_transactions enable row level security;

create or replace function public.vendor_shop(_vid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select shop_id from public.vendors where id = _vid
$$;
create policy "owner all vendor_tx" on public.vendor_transactions for all to authenticated
  using (public.is_shop_owner(public.vendor_shop(vendor_id)))
  with check (public.is_shop_owner(public.vendor_shop(vendor_id)));

-- ============ WASTAGE (owner only) ============
create table public.wastage_log (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  photo_url text,
  estimated_cost numeric,
  note text,
  logged_by_user_id uuid references public.profiles(id),
  logged_at timestamptz not null default now()
);
grant select, insert, update, delete on public.wastage_log to authenticated;
grant all on public.wastage_log to service_role;
alter table public.wastage_log enable row level security;
create policy "owner all wastage" on public.wastage_log for all to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));

-- ============ INGREDIENTS (owner only) ============
create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  ingredient_name_en text not null,
  ingredient_name_hi text,
  ingredient_name_mr text,
  unit text not null,
  current_stock numeric not null default 0,
  low_stock_alert_threshold numeric,
  average_cost_per_unit numeric,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.ingredients to authenticated;
grant all on public.ingredients to service_role;
alter table public.ingredients enable row level security;
create policy "owner all ingredients" on public.ingredients for all to authenticated
  using (public.is_shop_owner(shop_id)) with check (public.is_shop_owner(shop_id));

create table public.ingredient_purchases (
  id uuid primary key default gen_random_uuid(),
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  vendor_id uuid references public.vendors(id),
  quantity numeric not null,
  total_cost numeric not null,
  cost_per_unit numeric not null,
  purchased_at date not null default current_date
);
grant select, insert, update, delete on public.ingredient_purchases to authenticated;
grant all on public.ingredient_purchases to service_role;
alter table public.ingredient_purchases enable row level security;

create or replace function public.ingredient_shop(_iid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select shop_id from public.ingredients where id = _iid
$$;
create policy "owner all ing_purchases" on public.ingredient_purchases for all to authenticated
  using (public.is_shop_owner(public.ingredient_shop(ingredient_id)))
  with check (public.is_shop_owner(public.ingredient_shop(ingredient_id)));

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  quantity_used numeric not null,
  unique (menu_item_id, ingredient_id)
);
grant select, insert, update, delete on public.recipe_ingredients to authenticated;
grant all on public.recipe_ingredients to service_role;
alter table public.recipe_ingredients enable row level security;

create or replace function public.menu_item_shop(_mid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select shop_id from public.menu_items where id = _mid
$$;
create policy "owner all recipes" on public.recipe_ingredients for all to authenticated
  using (public.is_shop_owner(public.menu_item_shop(menu_item_id)))
  with check (public.is_shop_owner(public.menu_item_shop(menu_item_id)));

-- ============ NOTIFICATIONS ============
create table public.notifications_log (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  type text,
  sent_at timestamptz not null default now(),
  read boolean not null default false
);
grant select, insert, update, delete on public.notifications_log to authenticated;
grant all on public.notifications_log to service_role;
alter table public.notifications_log enable row level security;
create policy "user or owner reads notifications" on public.notifications_log for select to authenticated
  using (user_id = auth.uid() or public.is_shop_owner(shop_id));
create policy "shop members insert notifications" on public.notifications_log for insert to authenticated
  with check (public.is_shop_member(shop_id));
create policy "user marks own read" on public.notifications_log for update to authenticated
  using (user_id = auth.uid() or public.is_shop_owner(shop_id))
  with check (user_id = auth.uid() or public.is_shop_owner(shop_id));

-- ============ REALTIME ============
alter publication supabase_realtime add table public.tables;
alter publication supabase_realtime add table public.table_orders;
alter publication supabase_realtime add table public.table_order_items;
alter publication supabase_realtime add table public.notifications_log;
