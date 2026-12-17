-- GLOBAL ISLAMIC — Initial Database Schema, RLS Policies & Storage Setup
-- Follows Supabase & PostgreSQL security and indexing best practices.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Helper Trigger for updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists profiles_email_idx on public.profiles (email);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.phone
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 3. Admin Users
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'editor', 'support')),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists admin_users_user_id_idx on public.admin_users (user_id);

create trigger admin_users_set_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Addresses
-- ---------------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists addresses_user_id_idx on public.addresses (user_id);

create trigger addresses_set_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Categories (Collections)
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  editorial_tagline text,
  image_url text,
  display_order integer not null default 0,
  is_featured boolean not null default true,
  is_active boolean not null default true,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists categories_slug_idx on public.categories (slug);
create index if not exists categories_display_order_idx on public.categories (display_order);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Products & Product Images
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text unique not null,
  arabic_title text,
  short_description text,
  description text not null,
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  sku text unique,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_customizable boolean not null default false,
  is_best_seller boolean not null default false,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  frame_sizes jsonb not null default '[]'::jsonb,
  frame_colors jsonb not null default '[]'::jsonb,
  materials text,
  dimensions_summary text,
  weight_kg numeric(6,2),
  delivery_estimate text not null default '5–7 business days worldwide',
  specifications jsonb not null default '{}'::jsonb,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_slug_idx on public.products (slug);
create index if not exists products_active_featured_idx on public.products (is_active, is_best_seller, is_featured);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists product_images_product_id_idx on public.product_images (product_id, sort_order);

-- ---------------------------------------------------------------------------
-- 7. Reviews
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  author_location text,
  rating integer not null check (rating between 1 and 5),
  title text,
  comment text not null,
  image_url text,
  is_verified_purchase boolean not null default false,
  is_approved boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists reviews_product_id_idx on public.reviews (product_id);
create index if not exists reviews_user_id_idx on public.reviews (user_id);

-- ---------------------------------------------------------------------------
-- 8. Wishlists
-- ---------------------------------------------------------------------------
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, product_id)
);

create index if not exists wishlists_user_id_idx on public.wishlists (user_id);
create index if not exists wishlists_product_id_idx on public.wishlists (product_id);

-- ---------------------------------------------------------------------------
-- 9. Coupons
-- ---------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  description text,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(12,2) not null check (discount_value > 0),
  min_order_amount numeric(12,2) not null default 0,
  max_discount_amount numeric(12,2),
  usage_limit integer,
  used_count integer not null default 0,
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists coupons_code_idx on public.coupons (code);

create trigger coupons_set_updated_at
  before update on public.coupons
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 10. Orders & Order Items
-- ---------------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create or replace function public.generate_order_number()
returns text
language plpgsql
set search_path = ''
as $$
declare
  seq_val bigint;
begin
  seq_val := nextval('public.order_number_seq');
  return 'GI-' || to_char(timezone('utc', now()), 'YYYY') || '-' || lpad(seq_val::text, 5, '0');
end;
$$;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default public.generate_order_number(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text,
  customer_phone text not null,
  shipping_address jsonb not null,
  order_source text not null default 'online' check (order_source in ('online', 'offline', 'whatsapp', 'showroom')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded', 'cash_on_delivery', 'bank_transfer')),
  payment_method text not null default 'razorpay',
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  coupon_code text,
  subtotal numeric(12,2) not null default 0,
  discount_amount numeric(12,2) not null default 0,
  shipping_amount numeric(12,2) not null default 0,
  total_amount numeric(12,2) not null default 0,
  currency text not null default 'INR',
  tracking_number text,
  tracking_carrier text,
  notes text,
  created_by_admin_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_order_number_idx on public.orders (order_number);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text,
  product_image text,
  frame_size text,
  frame_color text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  total_price numeric(12,2) not null check (total_price >= 0),
  customization_details jsonb
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);

-- ---------------------------------------------------------------------------
-- 11. Custom Art Requests
-- ---------------------------------------------------------------------------
create sequence if not exists public.custom_request_seq start 101;

create or replace function public.generate_custom_request_number()
returns text
language plpgsql
set search_path = ''
as $$
declare
  seq_val bigint;
begin
  seq_val := nextval('public.custom_request_seq');
  return 'GIA-' || to_char(timezone('utc', now()), 'YYYY') || '-' || lpad(seq_val::text, 4, '0');
end;
$$;

create table if not exists public.custom_art_requests (
  id uuid primary key default gen_random_uuid(),
  request_number text unique not null default public.generate_custom_request_number(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  arabic_calligraphy_text text,
  personalized_names text,
  frame_size text not null,
  frame_finish text not null default 'Matte Black Museum Frame',
  design_notes text not null,
  reference_image_url text,
  budget_range text,
  status text not null default 'new' check (status in ('new', 'reviewing', 'quoted', 'in_production', 'completed', 'archived')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists custom_art_requests_user_id_idx on public.custom_art_requests (user_id);
create index if not exists custom_art_requests_status_idx on public.custom_art_requests (status);

create trigger custom_art_requests_set_updated_at
  before update on public.custom_art_requests
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 12. WhatsApp Notification Logs
-- ---------------------------------------------------------------------------
create table if not exists public.whatsapp_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  recipient_phone text not null,
  template_name text not null,
  message_type text not null default 'order_confirmation',
  payload jsonb,
  status text not null default 'queued' check (status in ('queued', 'sent', 'delivered', 'failed', 'simulated')),
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists whatsapp_logs_order_id_idx on public.whatsapp_logs (order_id);
create index if not exists whatsapp_logs_created_at_idx on public.whatsapp_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- 13. Row Level Security (RLS) Policies
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.custom_art_requests enable row level security;
alter table public.whatsapp_logs enable row level security;

-- Profiles: users read/update own profile; admins read all
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()));

-- Admin users: authenticated user can read own admin row; super_admin writes via app_metadata or service role (avoids self-referential RLS recursion)
create policy "admin_users_select_self" on public.admin_users
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
  );

create policy "admin_users_manage_super_admin" on public.admin_users
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

-- Addresses: strictly user-owned
create policy "addresses_select_own" on public.addresses
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "addresses_insert_own" on public.addresses
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "addresses_update_own" on public.addresses
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "addresses_delete_own" on public.addresses
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- Categories: anon read active only; authenticated read active or admin
create policy "categories_anon_read" on public.categories
  for select to anon
  using (is_active = true);

create policy "categories_auth_read" on public.categories
  for select to authenticated
  using (
    is_active = true
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "categories_admin_write" on public.categories
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- Products: anon read active only; authenticated read active or admin
create policy "products_anon_read" on public.products
  for select to anon
  using (is_active = true);

create policy "products_auth_read" on public.products
  for select to authenticated
  using (
    is_active = true
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "products_admin_write" on public.products
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- Product Images: public read, admin full access
create policy "product_images_public_read" on public.product_images
  for select to anon, authenticated
  using (true);

create policy "product_images_admin_write" on public.product_images
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- Reviews: anon read approved only; authenticated insert own or admin manage all
create policy "reviews_anon_read" on public.reviews
  for select to anon
  using (is_approved = true);

create policy "reviews_auth_read" on public.reviews
  for select to authenticated
  using (
    is_approved = true
    or user_id = (select auth.uid())
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "reviews_authenticated_insert" on public.reviews
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "reviews_admin_manage" on public.reviews
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- Wishlists: user-owned
create policy "wishlists_select_own" on public.wishlists
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "wishlists_insert_own" on public.wishlists
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "wishlists_delete_own" on public.wishlists
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- Coupons: anon read active only; authenticated read active or admin manage all
create policy "coupons_anon_read" on public.coupons
  for select to anon
  using (is_active = true);

create policy "coupons_auth_read" on public.coupons
  for select to authenticated
  using (
    is_active = true
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "coupons_admin_write" on public.coupons
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- Orders: user sees own orders; admin sees/manages all (guest checkout writes via server route)
create policy "orders_select_own_or_admin" on public.orders
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "orders_admin_manage" on public.orders
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- Order items: readable if parent order is owned by user or admin
create policy "order_items_select_own_or_admin" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (
          o.user_id = (select auth.uid())
          or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
        )
    )
  );

create policy "order_items_admin_manage" on public.order_items
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- Custom Art Requests: user reads own, anyone can submit via server route or authenticated user directly, admin manages all
create policy "custom_art_requests_select_own_or_admin" on public.custom_art_requests
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "custom_art_requests_insert_auth" on public.custom_art_requests
  for insert to authenticated
  with check (user_id is null or user_id = (select auth.uid()));

create policy "custom_art_requests_admin_manage" on public.custom_art_requests
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- WhatsApp logs: admin only
create policy "whatsapp_logs_admin_only" on public.whatsapp_logs
  for all to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true))
  with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true));

-- ---------------------------------------------------------------------------
-- 14. Explicit Data API Schema & Table Grants
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all routines in schema public to service_role;
grant select on public.categories, public.products, public.product_images, public.reviews, public.coupons to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.addresses, public.wishlists, public.custom_art_requests to authenticated;
grant select, insert, update, delete on public.admin_users, public.categories, public.products, public.product_images, public.reviews, public.coupons, public.orders, public.order_items, public.whatsapp_logs to authenticated;
grant usage, select on sequence public.order_number_seq, public.custom_request_seq to authenticated;

-- ---------------------------------------------------------------------------
-- 15. Storage Buckets & Policies
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('custom-references', 'custom-references', false)
on conflict (id) do nothing;

-- Product images: public read, admin upload/update/delete (upsert requires SELECT + INSERT + UPDATE)
create policy "product_images_bucket_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

create policy "product_images_bucket_admin_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "product_images_bucket_admin_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'product-images'
    and exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  )
  with check (
    bucket_id = 'product-images'
    and exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

create policy "product_images_bucket_admin_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'product-images'
    and exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );
