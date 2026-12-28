-- ============================================================================
-- adidas Storefront — Supabase PostgreSQL Schema
-- Run this script first in: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (extends auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  tier text not null default 'adiClub Member',
  member_since text not null default to_char(now(), 'FMMonth YYYY'),
  phone text default '',
  dob date,
  gender text default 'Prefer not to say',
  shoe_size text default 'UK 9',
  apparel_size text default 'M',
  address text default '',
  city text default '',
  state text default '',
  postal_code text default '',
  country text default 'India',
  points integer not null default 0 check (points >= 0),
  wallet_balance integer not null default 5000 check (wallet_balance >= 0),
  settings jsonb not null default '{
    "orderUpdates": true,
    "offerAlerts": true,
    "pointsAlerts": true,
    "defaultDelivery": "standard",
    "reducedMotion": false,
    "highContrast": false,
    "surfaceTheme": "white",
    "textScale": "standard",
    "cornerStyle": "sharp",
    "twoFactorAuth": false,
    "loginAlerts": true,
    "personalizedAds": false,
    "analyticsSharing": true,
    "marketingEmails": true,
    "publicProfile": true,
    "lowStockThreshold": 10,
    "autoApproveReviews": true
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  label text not null unique,
  short_label text not null,
  description text default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. PRODUCTS
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  sku text not null unique,
  name text not null,
  category_id text not null references public.categories(id) on delete restrict,
  gender text not null default 'Unisex' check (gender in ('Men', 'Women', 'Unisex')),
  price integer not null check (price > 0),
  original_price integer check (original_price is null or original_price >= price),
  badge text,
  image text not null,
  colors jsonb not null default '[]'::jsonb,
  sizes jsonb not null default '[]'::jsonb,
  stock integer not null default 0 check (stock >= 0),
  fit text default 'True to size',
  material text default '',
  description text default '',
  highlights jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_stock on public.products(stock);

-- ----------------------------------------------------------------------------
-- 4. REVIEWS
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id text primary key default ('rev-' || substr(gen_random_uuid()::text, 1, 8)),
  product_id text not null references public.products(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  author text not null,
  rating integer not null check (rating between 1 and 5),
  title text not null,
  comment text not null,
  size_purchased text default 'Standard',
  review_date date not null default current_date,
  verified boolean not null default false,
  helpful integer not null default 0 check (helpful >= 0),
  status text not null default 'approved' check (status in ('approved', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product on public.reviews(product_id);
create index if not exists idx_reviews_status on public.reviews(status);

-- ----------------------------------------------------------------------------
-- 5. WISHLIST
-- ----------------------------------------------------------------------------
create table if not exists public.wishlist_items (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ----------------------------------------------------------------------------
-- 6. ORDERS & ORDER ITEMS
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id text primary key,
  user_id uuid references public.profiles(id) on delete set null,
  customer_email text not null,
  customer_name text not null,
  status text not null default 'Processing' check (status in ('Processing', 'In Transit', 'Delivered', 'Cancelled')),
  subtotal integer not null check (subtotal >= 0),
  discount integer not null default 0 check (discount >= 0),
  points_used integer not null default 0 check (points_used >= 0),
  points_earned integer not null default 0 check (points_earned >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  delivery_method text not null default 'standard' check (delivery_method in ('standard', 'express')),
  payment_method text not null,
  total integer not null check (total >= 0),
  shipping_address text not null,
  order_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  name text not null,
  size text not null,
  color text default 'Standard',
  qty integer not null check (qty > 0),
  price integer not null check (price >= 0)
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- ----------------------------------------------------------------------------
-- 7. LOYALTY POINTS & ADIDAS WALLET LEDGERS
-- ----------------------------------------------------------------------------
create table if not exists public.points_transactions (
  id text primary key default ('pt-' || substr(gen_random_uuid()::text, 1, 8)),
  user_id uuid not null references public.profiles(id) on delete cascade,
  description text not null,
  amount integer not null check (amount > 0),
  type text not null check (type in ('earned', 'redeemed')),
  tx_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_points_tx_user on public.points_transactions(user_id);

create table if not exists public.wallet_transactions (
  id text primary key default ('wl-' || substr(gen_random_uuid()::text, 1, 8)),
  user_id uuid not null references public.profiles(id) on delete cascade,
  description text not null,
  amount integer not null check (amount > 0),
  type text not null check (type in ('credit', 'debit')),
  tx_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_wallet_tx_user on public.wallet_transactions(user_id);

-- ----------------------------------------------------------------------------
-- 8. PROMO CODES
-- ----------------------------------------------------------------------------
create table if not exists public.promo_codes (
  code text primary key,
  title text not null,
  description text default '',
  discount_type text not null check (discount_type in ('percent', 'flat')),
  discount_value integer not null check (discount_value > 0),
  min_order_amount integer not null default 0 check (min_order_amount >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. ACTIVITY LOGS (Admin Dashboard & Audit Trail)
-- ----------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id text primary key default ('act-' || substr(gen_random_uuid()::text, 1, 8)),
  type text not null check (type in ('order', 'inventory', 'user', 'review', 'system')),
  actor text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_type on public.activity_logs(type);
create index if not exists idx_activity_created on public.activity_logs(created_at desc);

-- ----------------------------------------------------------------------------
-- 10. SUPPORT TICKETS (Help Panel)
-- ----------------------------------------------------------------------------
create table if not exists public.support_tickets (
  id text primary key default ('SUP-' || lpad(floor(random() * 9000 + 1000)::text, 4, '0')),
  user_id uuid references public.profiles(id) on delete set null,
  author text not null,
  email text not null,
  role text not null default 'user',
  category text not null,
  subject text not null,
  message text not null,
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- HELPER FUNCTIONS & TRIGGERS
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Auto-create profile + ₹5,000 starter wallet when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, role, phone, wallet_balance, points)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1)),
    new.email,
    'user',
    coalesce(new.raw_user_meta_data->>'phone', ''),
    5000,
    0
  )
  on conflict (id) do nothing;

  insert into public.wallet_transactions (user_id, description, amount, type)
  values (new.id, 'Welcome adidas Wallet starter balance', 5000, 'credit');

  insert into public.activity_logs (type, actor, message)
  values ('user', coalesce(nullif(new.raw_user_meta_data->>'name', ''), new.email),
          'New customer signed up — ₹5,000 starter wallet issued');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.points_transactions enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.promo_codes enable row level security;
alter table public.activity_logs enable row level security;
alter table public.support_tickets enable row level security;

-- Categories: public read, admin write
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories" on public.categories for select using (true);
drop policy if exists "Admin manage categories" on public.categories;
create policy "Admin manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- Products: public read, admin write
drop policy if exists "Public read products" on public.products;
create policy "Public read products" on public.products for select using (true);
drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- Promo codes: public read active, admin manage
drop policy if exists "Public read active promos" on public.promo_codes;
create policy "Public read active promos" on public.promo_codes for select using (active = true or public.is_admin());
drop policy if exists "Admin manage promos" on public.promo_codes;
create policy "Admin manage promos" on public.promo_codes for all using (public.is_admin()) with check (public.is_admin());

-- Profiles: own read/update, admin full access
drop policy if exists "Users view own profile" on public.profiles;
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));
drop policy if exists "Admin manage profiles" on public.profiles;
create policy "Admin manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Reviews: public read approved, authenticated insert, admin manage
drop policy if exists "Public read approved reviews" on public.reviews;
create policy "Public read approved reviews" on public.reviews for select using (status = 'approved' or public.is_admin() or auth.uid() = user_id);
drop policy if exists "Users create reviews" on public.reviews;
create policy "Users create reviews" on public.reviews for insert with check (true);
drop policy if exists "Admin manage reviews" on public.reviews;
create policy "Admin manage reviews" on public.reviews for all using (public.is_admin()) with check (public.is_admin());

-- Wishlist: own read/write
drop policy if exists "Users manage own wishlist" on public.wishlist_items;
create policy "Users manage own wishlist" on public.wishlist_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Orders: own read, insert for checkout, admin full access
drop policy if exists "Users view own orders" on public.orders;
create policy "Users view own orders" on public.orders for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Users place orders" on public.orders;
create policy "Users place orders" on public.orders for insert with check (auth.uid() = user_id or user_id is null);
drop policy if exists "Admin manage orders" on public.orders;
create policy "Admin manage orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());

-- Order items: follows parent order access
drop policy if exists "Users view own order items" on public.order_items;
create policy "Users view own order items" on public.order_items for select using (
  public.is_admin() or exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()
  )
);
drop policy if exists "Insert order items" on public.order_items;
create policy "Insert order items" on public.order_items for insert with check (true);
drop policy if exists "Admin manage order items" on public.order_items;
create policy "Admin manage order items" on public.order_items for all using (public.is_admin()) with check (public.is_admin());

-- Points & Wallet ledgers: own read, admin full access
drop policy if exists "Users view own points" on public.points_transactions;
create policy "Users view own points" on public.points_transactions for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Admin manage points" on public.points_transactions;
create policy "Admin manage points" on public.points_transactions for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users view own wallet" on public.wallet_transactions;
create policy "Users view own wallet" on public.wallet_transactions for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Users insert own wallet topup" on public.wallet_transactions;
create policy "Users insert own wallet topup" on public.wallet_transactions for insert with check (auth.uid() = user_id or public.is_admin());
drop policy if exists "Admin manage wallet" on public.wallet_transactions;
create policy "Admin manage wallet" on public.wallet_transactions for all using (public.is_admin()) with check (public.is_admin());

-- Activity logs: admin read/delete, anyone authenticated or anon can append audit event
drop policy if exists "Admin read activity" on public.activity_logs;
create policy "Admin read activity" on public.activity_logs for select using (public.is_admin());
drop policy if exists "Append activity log" on public.activity_logs;
create policy "Append activity log" on public.activity_logs for insert with check (true);
drop policy if exists "Admin clear activity" on public.activity_logs;
create policy "Admin clear activity" on public.activity_logs for delete using (public.is_admin());

-- Support tickets: own read, open insert, admin full access
drop policy if exists "Users view own tickets" on public.support_tickets;
create policy "Users view own tickets" on public.support_tickets for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Submit support ticket" on public.support_tickets;
create policy "Submit support ticket" on public.support_tickets for insert with check (true);
drop policy if exists "Admin manage tickets" on public.support_tickets;
create policy "Admin manage tickets" on public.support_tickets for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- OPTIONAL: Promote an existing signed-up user to Admin
-- Replace the email below AFTER signing up via Supabase Auth:
--   update public.profiles set role = 'admin', tier = 'Global Operations'
--   where email = 'YOUR_ADMIN_EMAIL';
-- ----------------------------------------------------------------------------
