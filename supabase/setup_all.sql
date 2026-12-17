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

-- GLOBAL ISLAMIC — Curated Luxury Seed Data
-- Run after 20261217000001_initial_schema.sql

insert into public.categories (name, slug, description, editorial_tagline, image_url, display_order, is_featured, seo_title, seo_description)
values
  (
    'Islamic Wall Arts',
    'islamic-wall-arts',
    'Monumental monochrome compositions crafted for contemporary architectural residences and sanctuaries.',
    'ARCHITECTURAL MONOCHROME EDITIONS',
    '/images/hero-interior.jpg',
    1,
    true,
    'Islamic Wall Arts | GLOBAL ISLAMIC',
    'Explore museum-grade monochrome Islamic wall art designed for luxury interiors.'
  ),
  (
    'Ayatul Kursi Collection',
    'ayatul-kursi-collection',
    'The Verse of the Throne rendered in classical Thuluth and geometric Kufic scripts on archival cotton rag.',
    'THE VERSE OF THE THRONE',
    '/images/ayatul-kursi-gallery.jpg',
    2,
    true,
    'Ayatul Kursi Collection | GLOBAL ISLAMIC',
    'Timeless Ayatul Kursi framed calligraphy in strict black and white luxury editions.'
  ),
  (
    'Surah Al-Fatiha Collection',
    'surah-al-fatiha-collection',
    'The Opening Chapter composed with balanced rhythm, deep charcoal grounds, and museum framing.',
    'THE OPENING CHAPTER',
    '/images/surah-fatiha-frame.jpg',
    3,
    true,
    'Surah Al-Fatiha Collection | GLOBAL ISLAMIC',
    'Minimalist Surah Al-Fatiha calligraphy frames for serene living spaces.'
  ),
  (
    'Allah & Muhammad Calligraphy',
    'allah-muhammad-calligraphy',
    'Balanced diptychs celebrating sacred names through stark contrast and sculptural spacing.',
    'SACRED DIPTYCH STUDIES',
    '/images/allah-muhammad-diptych.jpg',
    4,
    true,
    'Allah & Muhammad Calligraphy | GLOBAL ISLAMIC',
    'Paired Allah and Muhammad calligraphy frames in gallery monochrome.'
  ),
  (
    'Quranic Verses',
    'quranic-verses',
    'Curated verses of patience, gratitude, and light—translated into timeless gallery editions.',
    'VERSES OF LIGHT & STILLNESS',
    '/images/quranic-triptych.jpg',
    5,
    true,
    'Quranic Verses Wall Art | GLOBAL ISLAMIC',
    'Contemporary Quranic verse wall frames with archival museum glass.'
  ),
  (
    'Arabic Calligraphy',
    'arabic-calligraphy',
    'Master studies in Diwani, Thuluth, and Square Kufic by classical calligraphers.',
    'CLASSICAL & MODERN SCRIPTS',
    '/images/brand-story-interior.jpg',
    6,
    true,
    'Arabic Calligraphy Art | GLOBAL ISLAMIC',
    'Hand-composed Arabic calligraphy editions in black and white.'
  ),
  (
    'Islamic Home Décor',
    'islamic-home-decor',
    'Architectural reliefs, sculptural calligraphic objects, and monochrome interior accents.',
    'SCULPTURAL OBJECTS & RELIEFS',
    '/images/islamic-decor-sculpture.jpg',
    7,
    true,
    'Islamic Home Décor | GLOBAL ISLAMIC',
    'Minimalist Islamic home décor, architectural reliefs, and tabletop pieces.'
  ),
  (
    'Customized Islamic Frames',
    'customized-islamic-frames',
    'Bespoke commissions tailored to your wall dimensions, preferred verses, and family names.',
    'BESPOKE ATELIER COMMISSIONS',
    '/images/custom-atelier.jpg',
    8,
    true,
    'Customized Islamic Frames | GLOBAL ISLAMIC',
    'Commission custom Arabic calligraphy and bespoke Islamic frames.'
  )
on conflict (slug) do nothing;

with cat as (
  select id, slug from public.categories
)
insert into public.products (
  category_id, name, slug, arabic_title, short_description, description,
  price, compare_at_price, sku, stock_quantity, is_customizable,
  is_best_seller, is_featured, frame_sizes, frame_colors,
  materials, dimensions_summary, weight_kg, delivery_estimate, specifications,
  seo_title, seo_description
)
values
  (
    (select id from cat where slug = 'ayatul-kursi-collection'),
    'Ayatul Kursi — Obsidian Thuluth Edition',
    'ayatul-kursi-obsidian-thuluth',
    'آيَةُ الْكُرْسِيّ',
    'Monumental Thuluth calligraphy set against matte obsidian cotton rag in an anodized matte black frame.',
    'Hand-composed in classical Thuluth script, this gallery edition pairs profound spiritual presence with restrained architectural minimalism. Printed on 310gsm Hahnemühle museum cotton rag with deep carbon pigment inks and sealed beneath anti-reflective museum glass.',
    14900.00,
    18500.00,
    'GI-AK-001',
    24,
    true,
    true,
    true,
    '[{"label":"24 × 36 in","dimensions":"60 × 90 cm","priceDelta":0},{"label":"32 × 48 in","dimensions":"80 × 120 cm","priceDelta":5500},{"label":"40 × 60 in","dimensions":"100 × 150 cm","priceDelta":11000}]'::jsonb,
    '[{"name":"Matte Obsidian Black","hex":"#000000"},{"name":"Gallery White Oak","hex":"#F8F8F8"}]'::jsonb,
    '310gsm Archival Cotton Rag, Carbon Pigment Ink, Anodized Aluminum Frame, Anti-Reflective UV Glass',
    '24 × 36 in (Customizable up to 40 × 60 in)',
    4.80,
    '5–7 business days worldwide',
    '{"Script":"Classical Thuluth","Paper":"310gsm Museum Cotton Rag","Frame Profile":"18mm Architectural Matte Black","Glazing":"99% UV-Filtering Gallery Acrylic","Mounting":"Concealed French Cleat Included"}'::jsonb,
    'Ayatul Kursi Obsidian Thuluth Edition | GLOBAL ISLAMIC',
    'Monumental black-and-white Ayatul Kursi framed wall art in classical Thuluth calligraphy.'
  ),
  (
    (select id from cat where slug = 'allah-muhammad-calligraphy'),
    'Allah & Muhammad — Sacred Kufic Diptych',
    'allah-muhammad-sacred-kufic-diptych',
    'الله • محمد',
    'Matched pair of architectural monochrome frames featuring geometric Kufic calligraphy on archival off-white.',
    'Designed as a disciplined diptych for main living rooms and entry foyers, the sacred names of Allah and Prophet Muhammad (peace be upon him) are rendered in razor-sharp geometric Kufic with balanced negative space.',
    16500.00,
    19900.00,
    'GI-AM-002',
    18,
    false,
    true,
    true,
    '[{"label":"18 × 24 in (Pair)","dimensions":"45 × 60 cm × 2","priceDelta":0},{"label":"24 × 32 in (Pair)","dimensions":"60 × 80 cm × 2","priceDelta":4800},{"label":"30 × 40 in (Pair)","dimensions":"75 × 100 cm × 2","priceDelta":9500}]'::jsonb,
    '[{"name":"Matte Black Frame","hex":"#000000"},{"name":"Charcoal Ash","hex":"#111111"}]'::jsonb,
    '310gsm Archival Paper, Matte Black Ash Wood Frame, Acid-Free Conservation Mat',
    'Set of 2 Frames — 18 × 24 in each',
    6.20,
    '5–7 business days worldwide',
    '{"Script":"Square Geometric Kufic","Edition":"Matched Two-Piece Diptych","Matting":"8-Ply Conservation Museum Mat","Frame":"Hand-Finished Matte Black Ash"}'::jsonb,
    'Allah & Muhammad Sacred Kufic Diptych | GLOBAL ISLAMIC',
    'Luxury paired Allah & Muhammad black and white calligraphy frames.'
  ),
  (
    (select id from cat where slug = 'surah-al-fatiha-collection'),
    'Surah Al-Fatiha — Noir Linen Vertical Frame',
    'surah-al-fatiha-noir-linen',
    'سُورَةُ الْفَاتِحَة',
    'The Opening Chapter composed in serene vertical flow on deep charcoal cotton stock.',
    'An understated vertical statement celebrating Surah Al-Fatiha. Each stroke is balanced for quiet contemplation, floating within a recessed shadow-gap gallery frame.',
    12900.00,
    15500.00,
    'GI-SF-003',
    15,
    true,
    true,
    true,
    '[{"label":"20 × 30 in","dimensions":"50 × 75 cm","priceDelta":0},{"label":"28 × 42 in","dimensions":"70 × 105 cm","priceDelta":4500}]'::jsonb,
    '[{"name":"Matte Black Shadow Frame","hex":"#000000"}]'::jsonb,
    'Textured Charcoal Cotton Board, Archival White Pigment, Shadow-Gap Hardwood Frame',
    '20 × 30 in Vertical Gallery Format',
    3.90,
    '5–7 business days worldwide',
    '{"Script":"Contemporary Naskh-Thuluth","Finish":"Shadow-Gap Recessed Mount","Backing":"Acid-Free Archival Foamcore","Origin":"Global Islamic Atelier"}'::jsonb,
    'Surah Al-Fatiha Noir Linen Frame | GLOBAL ISLAMIC',
    'Minimalist Surah Al-Fatiha Islamic wall art in deep monochrome.'
  ),
  (
    (select id from cat where slug = 'quranic-verses'),
    'Sabr & Shukr — Architectural Triptych Set',
    'sabr-shukr-architectural-triptych',
    'فَاصْبِرْ صَبْرًا جَمِيلًا',
    'Three-panel minimalist Quranic reflection curated for grand living spaces and Majlis interiors.',
    'A rhythmic three-part study uniting Quranic verses of patience, gratitude, and divine light. Engineered for dramatic symmetry above sofas, stone mantels, and dining consoles.',
    24500.00,
    29500.00,
    'GI-QV-004',
    10,
    true,
    true,
    true,
    '[{"label":"16 × 24 in (Set of 3)","dimensions":"40 × 60 cm × 3","priceDelta":0},{"label":"24 × 36 in (Set of 3)","dimensions":"60 × 90 cm × 3","priceDelta":8500}]'::jsonb,
    '[{"name":"Matte Obsidian Black","hex":"#000000"},{"name":"Brushed Slate","hex":"#111111"}]'::jsonb,
    'Museum Cotton Canvas & Paper, Solid Timber Frame, Gallery Hanging Hardware',
    'Set of 3 Frames — 16 × 24 in each',
    8.50,
    '6–8 business days worldwide',
    '{"Panels":"3 Coordinated Framed Editions","Script":"Modern Diwani & Thuluth","Spacing Guide":"Included 1:1 Wall Template"}'::jsonb,
    'Sabr & Shukr Architectural Triptych | GLOBAL ISLAMIC',
    'Three-panel luxury black and white Quranic wall art triptych.'
  ),
  (
    (select id from cat where slug = 'islamic-wall-arts'),
    'Surah An-Nur (Light Upon Light) — Panoramic Edition',
    'surah-an-nur-panoramic',
    'نُورٌ عَلَىٰ نُورٍ',
    'Wide-format architectural calligraphy capturing Ayah An-Nur in razor-sharp monochrome contrast.',
    'Crafted as a horizontal anchor for minimalist bedrooms, libraries, and executive lounges. High-density matte black canvas absorbs ambient glare while stark white calligraphy commands attention.',
    18900.00,
    22000.00,
    'GI-WA-005',
    12,
    true,
    false,
    true,
    '[{"label":"48 × 24 in","dimensions":"120 × 60 cm","priceDelta":0},{"label":"60 × 30 in","dimensions":"150 × 75 cm","priceDelta":6500}]'::jsonb,
    '[{"name":"Matte Black Aluminum","hex":"#000000"}]'::jsonb,
    'Archival Matte Canvas, Solid Black Aluminum Float Frame',
    '48 × 24 in Panoramic',
    5.40,
    '5–7 business days worldwide',
    '{"Format":"Panoramic Float Frame","Script":"Minimalist Thuluth","Care":"Dry Microfiber Dusting"}'::jsonb,
    'Surah An-Nur Panoramic Calligraphy | GLOBAL ISLAMIC',
    'Panoramic monochrome Light Upon Light Islamic wall art.'
  ),
  (
    (select id from cat where slug = 'islamic-home-decor'),
    'Al-Mizan — Geometric Mashrabiya Relief & Monolith',
    'al-mizan-mashrabiya-relief',
    'الْمِيزَان',
    'Sculptural architectural wall relief paired with minimalist matte black tabletop calligraphy.',
    'Beyond framed prints, Al-Mizan brings tactile Islamic geometry into modern consoles and entryways. Precision-milled matte composite relief with architectural shadow depth.',
    11500.00,
    null,
    'GI-HD-006',
    14,
    false,
    false,
    true,
    '[{"label":"24 × 24 in Relief","dimensions":"60 × 60 × 3 cm","priceDelta":0},{"label":"36 × 36 in Relief","dimensions":"90 × 90 × 3.5 cm","priceDelta":5000}]'::jsonb,
    '[{"name":"Chalk White Relief","hex":"#F8F8F8"},{"name":"Obsidian Matte","hex":"#111111"}]'::jsonb,
    'High-Density Architectural Mineral Composite, Hand-Sanded Matte Finish',
    '24 × 24 in Sculptural Relief',
    6.80,
    '7–10 business days worldwide',
    '{"Depth":"30mm Layered Relief","Finish":"Ultra-Matte Mineral Sealant","Installation":"Flush Steel Cleat System"}'::jsonb,
    'Al-Mizan Geometric Relief | GLOBAL ISLAMIC',
    'Minimalist black and white Islamic architectural home decor.'
  ),
  (
    (select id from cat where slug = 'arabic-calligraphy'),
    'Bismillah — Continuous Flow Study No. 04',
    'bismillah-continuous-flow-04',
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    'Single-stroke calligraphic study celebrating negative space and serene movement.',
    'An homage to minimalist editorial typography and classical Arabic ink mastery. Printed on crisp white archival cotton paper with razor-clean black pigment.',
    9800.00,
    12000.00,
    'GI-AC-007',
    30,
    true,
    false,
    true,
    '[{"label":"18 × 24 in","dimensions":"45 × 60 cm","priceDelta":0},{"label":"24 × 36 in","dimensions":"60 × 90 cm","priceDelta":3200}]'::jsonb,
    '[{"name":"Matte Black Frame","hex":"#000000"},{"name":"Pure White Gallery Frame","hex":"#FFFFFF"}]'::jsonb,
    '310gsm Museum Etching Paper, Solid Timber Frame',
    '18 × 24 in',
    2.90,
    '4–6 business days worldwide',
    '{"Script":"Freehand Contemporary Jali Diwani","Paper":"Pure White Cotton Etching","Edition":"Open Atelier Series"}'::jsonb,
    'Bismillah Continuous Flow Study | GLOBAL ISLAMIC',
    'Minimalist black-on-white Bismillah Arabic calligraphy frame.'
  ),
  (
    (select id from cat where slug = 'customized-islamic-frames'),
    'Bespoke Family Sanctuary Commission',
    'bespoke-family-sanctuary-commission',
    'بَارَكَ اللَّهُ لَكُمَا',
    'Custom-commissioned Arabic calligraphy featuring your chosen Quranic verse, Nikah date, or family name.',
    'Collaborate directly with our master calligrapher to craft an heirloom monochrome artwork tailored to your interior dimensions. Includes two digital calligraphic proofs prior to archival production and museum framing.',
    21900.00,
    null,
    'GI-CU-008',
    99,
    true,
    false,
    true,
    '[{"label":"24 × 36 in","dimensions":"60 × 90 cm","priceDelta":0},{"label":"36 × 48 in","dimensions":"90 × 120 cm","priceDelta":7500},{"label":"Custom Oversize (Up to 60 in)","dimensions":"Tailored to Space","priceDelta":14000}]'::jsonb,
    '[{"name":"Obsidian Black Ground","hex":"#000000"},{"name":"Pure White Gallery Ground","hex":"#FFFFFF"}]'::jsonb,
    'Original Digital & Ink Proofing, 310gsm Archival Cotton, Custom Hardwood Museum Frame',
    'Custom Dimensions (Starts at 24 × 36 in)',
    5.00,
    '10–14 business days (includes proof approval)',
    '{"Consultation":"1-on-1 Calligrapher Proofing","Proof Rounds":"2 Revisions Included","Certificate":"Signed Atelier Authenticity Card"}'::jsonb,
    'Bespoke Family Sanctuary Commission | GLOBAL ISLAMIC',
    'Commission custom Islamic calligraphy and personalized wall frames.'
  )
on conflict (slug) do nothing;

-- Primary & secondary images for seeded products
insert into public.product_images (product_id, image_url, alt_text, sort_order, is_primary)
select p.id, v.image_url, v.alt_text, v.sort_order, v.is_primary
from (
  values
    ('ayatul-kursi-obsidian-thuluth', '/images/ayatul-kursi-gallery.jpg', 'Ayatul Kursi Obsidian Thuluth framed calligraphy close-up', 0, true),
    ('ayatul-kursi-obsidian-thuluth', '/images/hero-interior.jpg', 'Ayatul Kursi wall art styled in minimalist living room', 1, false),
    ('allah-muhammad-sacred-kufic-diptych', '/images/allah-muhammad-diptych.jpg', 'Allah and Muhammad framed monochrome diptych', 0, true),
    ('allah-muhammad-sacred-kufic-diptych', '/images/hero-interior.jpg', 'Diptych scale reference in modern residence', 1, false),
    ('surah-al-fatiha-noir-linen', '/images/surah-fatiha-frame.jpg', 'Surah Al-Fatiha vertical noir linen wall frame', 0, true),
    ('surah-al-fatiha-noir-linen', '/images/brand-story-interior.jpg', 'Surah Al-Fatiha styled in quiet reading sanctuary', 1, false),
    ('sabr-shukr-architectural-triptych', '/images/quranic-triptych.jpg', 'Three-panel Quranic verse architectural triptych', 0, true),
    ('sabr-shukr-architectural-triptych', '/images/hero-interior.jpg', 'Monochrome living space installation', 1, false),
    ('surah-an-nur-panoramic', '/images/brand-story-interior.jpg', 'Surah An-Nur panoramic horizontal frame', 0, true),
    ('al-mizan-mashrabiya-relief', '/images/islamic-decor-sculpture.jpg', 'Al-Mizan geometric relief and tabletop calligraphy object', 0, true),
    ('bismillah-continuous-flow-04', '/images/allah-muhammad-diptych.jpg', 'Bismillah monochrome minimalist calligraphy print', 0, true),
    ('bespoke-family-sanctuary-commission', '/images/custom-atelier.jpg', 'Global Islamic bespoke calligraphy atelier desk', 0, true)
) as v(slug, image_url, alt_text, sort_order, is_primary)
join public.products p on p.slug = v.slug
where not exists (
  select 1 from public.product_images pi where pi.product_id = p.id
);

-- Seed verified customer reviews
insert into public.reviews (product_id, author_name, author_location, rating, title, comment, image_url, is_verified_purchase, is_approved)
select p.id, v.author_name, v.author_location, v.rating, v.title, v.comment, v.image_url, true, true
from (
  values
    ('ayatul-kursi-obsidian-thuluth', 'Amina Al-Mansoor', 'Dubai, UAE', 5, 'Museum presence in our living room', 'The depth of the matte obsidian paper and crisp white Thuluth lettering transformed our main Majlis. Feels like a private gallery installation.', '/images/hero-interior.jpg'),
    ('allah-muhammad-sacred-kufic-diptych', 'Tariq Rahman', 'London, UK', 5, 'Architectural precision', 'Zero visual noise—just pure black, crisp archival white, and extraordinary craftsmanship. Packaging arrived ready for wall mounting.', '/images/allah-muhammad-diptych.jpg'),
    ('surah-al-fatiha-noir-linen', 'Zainab Siddiqui', 'Mumbai, India', 5, 'Serene and deeply spiritual', 'We wanted Islamic wall art that matched our monochrome minimalist interior without gold glitter. Global Islamic nailed every millimeter.', '/images/surah-fatiha-frame.jpg'),
    ('sabr-shukr-architectural-triptych', 'Omar Farooq', 'Toronto, Canada', 5, 'Worth every penny', 'The included hanging template made aligning all three panels effortless. Anti-reflective glass has zero glare even facing large windows.', '/images/quranic-triptych.jpg')
) as v(slug, author_name, author_location, rating, title, comment, image_url)
join public.products p on p.slug = v.slug
where not exists (
  select 1 from public.reviews r where r.product_id = p.id and r.author_name = v.author_name
);

-- Seed promotional coupons
insert into public.coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active)
values
  ('ATELIER10', '10% courtesy privilege on gallery editions', 'percentage', 10, 5000, 5000, true),
  ('WELCOME1000', '₹1,000 off first residence collection order', 'fixed', 1000, 10000, null, true)
on conflict (code) do nothing;
