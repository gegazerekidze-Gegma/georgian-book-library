-- Public author biographies and portraits; only administrators may edit.
-- Run once in Supabase Dashboard -> SQL Editor. Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.author_profiles (
  author_key text primary key
    check (length(trim(author_key)) between 1 and 180),
  author_name text not null
    check (length(trim(author_name)) between 1 and 180),
  biography text not null default ''
    check (length(biography) <= 12000),
  image_path text,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.author_profiles enable row level security;

drop policy if exists "Anyone can read author profiles" on public.author_profiles;
create policy "Anyone can read author profiles"
  on public.author_profiles for select to anon, authenticated
  using (true);

drop policy if exists "Admins can manage author profiles" on public.author_profiles;
create policy "Admins can manage author profiles"
  on public.author_profiles for all to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

grant select on public.author_profiles to anon, authenticated;
grant insert, update, delete on public.author_profiles to authenticated;
revoke all on public.author_profiles from public;

-- Public bucket for author portraits (maximum 5 MB per image).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'author-photos',
  'author-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view author photos" on storage.objects;
create policy "Anyone can view author photos"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'author-photos');

drop policy if exists "Admins can upload author photos" on storage.objects;
create policy "Admins can upload author photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'author-photos'
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can update author photos" on storage.objects;
create policy "Admins can update author photos"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'author-photos'
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'author-photos'
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can delete author photos" on storage.objects;
create policy "Admins can delete author photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'author-photos'
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

notify pgrst, 'reload schema';
