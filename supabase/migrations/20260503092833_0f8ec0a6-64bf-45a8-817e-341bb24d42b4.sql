
alter function public.set_updated_at() set search_path = public;

revoke execute on function public.has_role(uuid, public.app_role) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- Replace broad public SELECT on product-images with a narrower one
drop policy if exists "Public can view product images" on storage.objects;
create policy "Anyone can read product image files"
  on storage.objects for select
  using (bucket_id = 'product-images');
