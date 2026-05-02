-- Lock down SECURITY DEFINER helper functions
revoke execute on function public.has_role(uuid, app_role) from public, anon;
revoke execute on function public.get_user_roles(uuid) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- Re-grant only what's needed
grant execute on function public.has_role(uuid, app_role) to authenticated;
grant execute on function public.get_user_roles(uuid) to authenticated;

-- Set explicit search_path on set_updated_at (was missing)
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end$$;

-- Restrict avatars bucket SELECT to authenticated users only (no anonymous listing)
drop policy if exists "Avatars readable by anyone" on storage.objects;
create policy "Avatars readable by authenticated"
  on storage.objects for select to authenticated using (bucket_id = 'avatars');