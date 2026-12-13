-- =============================================================================
-- Jagruti Tiffin Service — database schema
--
-- How to run: Supabase dashboard > SQL Editor > New query > paste this whole
-- file > Run. Run it once on a fresh project (running it twice will fail
-- because the tables already exist).
--
-- Security model (Row Level Security):
--   * Customers can only see and create their OWN profile, orders,
--     order items and subscriptions.
--   * Everyone (even logged-out visitors) can read the menu.
--   * Only you (the owner) can change the menu, order statuses and
--     subscription statuses — do that from the Supabase dashboard.
--     (The dashboard / service role key bypasses RLS.)
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. PROFILES — one row per logged-in user (extra info about them)
-- -----------------------------------------------------------------------------
create table public.profiles (
  -- Same id as the user's login account in auth.users.
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text,
  phone      text,
  address    text,
  created_at timestamptz not null default now()
);

-- Automatically create an empty profile whenever someone signs up,
-- so the app never has to worry about a missing profile row.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name, phone)
  values (
    new.id,
    new.raw_user_meta_data ->> 'name',  -- filled if the app sends a name at sign-up
    new.phone
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- -----------------------------------------------------------------------------
-- 2. MENU_ITEMS — the dishes / tiffins customers can order
-- -----------------------------------------------------------------------------
create table public.menu_items (
  id           bigint generated always as identity primary key,
  name         text not null,
  description  text,
  price        numeric(10, 2) not null check (price >= 0),  -- in rupees, e.g. 120.00
  image_url    text,
  is_available boolean not null default true,  -- set false to hide from the menu
  created_at   timestamptz not null default now()
);


-- -----------------------------------------------------------------------------
-- 3. ORDERS — one row per order a customer places
-- -----------------------------------------------------------------------------
create table public.orders (
  id            bigint generated always as identity primary key,
  -- Defaults to the logged-in user, so the app doesn't need to send it.
  user_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  status        text not null default 'pending'
                check (status in ('pending', 'confirmed', 'preparing',
                                  'out_for_delivery', 'delivered', 'cancelled')),
  -- Calculated automatically from order_items (see trigger below).
  total         numeric(10, 2) not null default 0 check (total >= 0),
  delivery_date date not null,
  address       text not null,
  created_at    timestamptz not null default now()
);

create index orders_user_id_idx on public.orders (user_id);


-- -----------------------------------------------------------------------------
-- 4. ORDER_ITEMS — the dishes inside each order
-- -----------------------------------------------------------------------------
create table public.order_items (
  id           bigint generated always as identity primary key,
  order_id     bigint not null references public.orders (id) on delete cascade,
  menu_item_id bigint not null references public.menu_items (id),
  quantity     integer not null default 1 check (quantity > 0),
  -- Price of ONE item at the time of ordering (so later menu price changes
  -- don't change old orders). Filled in automatically from menu_items.
  price        numeric(10, 2) not null default 0 check (price >= 0),
  created_at   timestamptz not null default now()
);

create index order_items_order_id_idx on public.order_items (order_id);

-- Copy the real price from the menu, so customers can't send a fake price.
create function public.set_order_item_price()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  select price into new.price
  from public.menu_items
  where id = new.menu_item_id;
  return new;
end;
$$;

create trigger before_order_item_insert
  before insert on public.order_items
  for each row execute function public.set_order_item_price();

-- Keep orders.total equal to the sum of its items (price x quantity).
create function public.update_order_total()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  update public.orders
  set total = (
    select coalesce(sum(price * quantity), 0)
    from public.order_items
    where order_id = new.order_id
  )
  where id = new.order_id;
  return null;
end;
$$;

create trigger after_order_item_insert
  after insert on public.order_items
  for each row execute function public.update_order_total();


-- -----------------------------------------------------------------------------
-- 5. SUBSCRIPTIONS — weekly / monthly tiffin plans
-- -----------------------------------------------------------------------------
create table public.subscriptions (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  plan       text not null,  -- e.g. 'weekly_lunch', 'monthly_lunch_dinner'
  start_date date not null,
  end_date   date not null,
  status     text not null default 'pending'
             check (status in ('pending', 'active', 'paused', 'cancelled', 'expired')),
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create index subscriptions_user_id_idx on public.subscriptions (user_id);


-- =============================================================================
-- ROW LEVEL SECURITY
-- With RLS on, NOTHING is allowed unless a policy below allows it.
-- (select auth.uid()) = id of the logged-in user (null if logged out).
-- =============================================================================

alter table public.profiles      enable row level security;
alter table public.menu_items    enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.subscriptions enable row level security;

-- ---- profiles: users see and edit only their own profile ----
create policy "Users can view own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can create own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ---- menu_items: everyone can read; only the owner edits (via dashboard) ----
create policy "Anyone can view the menu"
  on public.menu_items for select to anon, authenticated
  using (true);

-- ---- orders: users see their own orders and can place new ones ----
-- They cannot change status or total — you update those from the dashboard.
create policy "Users can view own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can place own orders"
  on public.orders for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending' and total = 0);

-- ---- order_items: allowed only for orders that belong to the user ----
create policy "Users can view items of own orders"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = (select auth.uid())
  ));

-- Items can only be added while the order is still 'pending'.
create policy "Users can add items to own pending orders"
  on public.order_items for insert to authenticated
  with check (exists (
    select 1 from public.orders o
    where o.id = order_id
      and o.user_id = (select auth.uid())
      and o.status = 'pending'
  ));

-- ---- subscriptions: users see their own and can request new ones ----
-- New subscriptions start as 'pending'; you set them 'active' from the dashboard.
create policy "Users can view own subscriptions"
  on public.subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can request a subscription"
  on public.subscriptions for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending');
