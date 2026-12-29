-- ============================================================================
-- adidas Storefront — Supabase Storage Bucket (`adidas_images`) & Sync Policies
-- Run this script in: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Ensure the public storage bucket `adidas_images` exists
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'adidas_images',
  'adidas_images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

-- 2. Storage RLS Policies for `adidas_images`
-- Note: upsert requires SELECT + INSERT + UPDATE policies.
drop policy if exists "Public read adidas_images" on storage.objects;
create policy "Public read adidas_images"
  on storage.objects for select
  to public
  using (bucket_id = 'adidas_images');

drop policy if exists "Upload adidas_images" on storage.objects;
create policy "Upload adidas_images"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'adidas_images');

drop policy if exists "Update adidas_images" on storage.objects;
create policy "Update adidas_images"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'adidas_images')
  with check (bucket_id = 'adidas_images');

drop policy if exists "Delete adidas_images" on storage.objects;
create policy "Delete adidas_images"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'adidas_images');

-- 3. Grant Data API access & demo storefront sync policies for products/categories
-- (Allows the React Admin Console to add/edit/delete products and categories directly)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.products to anon, authenticated;
grant select, insert, update, delete on public.categories to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.reviews to anon, authenticated;
grant select, insert, update on public.orders to anon, authenticated;
grant select, insert on public.order_items to anon, authenticated;
grant select, insert on public.wallet_transactions to authenticated;
grant select, insert on public.points_transactions to authenticated;
grant select, insert, delete on public.activity_logs to anon, authenticated;
grant select, insert on public.support_tickets to anon, authenticated;

drop policy if exists "Storefront insert products" on public.products;
create policy "Storefront insert products"
  on public.products for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Storefront update products" on public.products;
create policy "Storefront update products"
  on public.products for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Storefront delete products" on public.products;
create policy "Storefront delete products"
  on public.products for delete
  to anon, authenticated
  using (true);

drop policy if exists "Storefront insert categories" on public.categories;
create policy "Storefront insert categories"
  on public.categories for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Storefront delete categories" on public.categories;
create policy "Storefront delete categories"
  on public.categories for delete
  to anon, authenticated
  using (true);

-- Ensure reviews read/insert/update/delete work cleanly for moderation
drop policy if exists "Public read approved reviews" on public.reviews;
create policy "Public read approved reviews"
  on public.reviews for select
  using (status = 'approved' or public.is_admin() or auth.uid() = user_id);

drop policy if exists "Users create reviews" on public.reviews;
create policy "Users create reviews"
  on public.reviews for insert
  with check (true);

drop policy if exists "Admin manage reviews" on public.reviews;
create policy "Admin manage reviews"
  on public.reviews for all
  using (public.is_admin())
  with check (public.is_admin());
