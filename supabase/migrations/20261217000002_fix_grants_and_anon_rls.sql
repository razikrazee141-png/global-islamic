-- Fix Data API grants for service_role & split anon/authenticated read policies
-- Run this once in Supabase SQL Editor.

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all routines in schema public to service_role;

drop policy if exists "categories_public_read" on public.categories;
drop policy if exists "categories_anon_read" on public.categories;
drop policy if exists "categories_auth_read" on public.categories;

create policy "categories_anon_read" on public.categories
  for select to anon
  using (is_active = true);

create policy "categories_auth_read" on public.categories
  for select to authenticated
  using (
    is_active = true
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

drop policy if exists "products_public_read" on public.products;
drop policy if exists "products_anon_read" on public.products;
drop policy if exists "products_auth_read" on public.products;

create policy "products_anon_read" on public.products
  for select to anon
  using (is_active = true);

create policy "products_auth_read" on public.products
  for select to authenticated
  using (
    is_active = true
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );

drop policy if exists "reviews_public_read" on public.reviews;
drop policy if exists "reviews_anon_read" on public.reviews;
drop policy if exists "reviews_auth_read" on public.reviews;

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

drop policy if exists "coupons_public_read_active" on public.coupons;
drop policy if exists "coupons_anon_read" on public.coupons;
drop policy if exists "coupons_auth_read" on public.coupons;

create policy "coupons_anon_read" on public.coupons
  for select to anon
  using (is_active = true);

create policy "coupons_auth_read" on public.coupons
  for select to authenticated
  using (
    is_active = true
    or exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()) and au.is_active = true)
  );
