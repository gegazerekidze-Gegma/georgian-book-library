-- Georgian Book Library: database and Storage security
-- Re-runnable migration. Run in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  description text,
  genre text,
  year text,
  cover_path text,
  file_path text,
  file_format text check (file_format in ('PDF', 'EPUB')),
  online_reading_enabled boolean not null default true,
  download_enabled boolean not null default true,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.books add column if not exists year text;
alter table public.books add column if not exists page_count integer;
alter table public.books add column if not exists online_reading_enabled boolean not null default true;
alter table public.books add column if not exists download_enabled boolean not null default true;
alter table public.books add column if not exists is_published boolean not null default false;
alter table public.books add column if not exists cover_path text;
alter table public.books add column if not exists file_path text;
alter table public.books add column if not exists file_format text;

create table if not exists public.user_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  online_reading_enabled boolean not null default true,
  download_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.user_access
  alter column online_reading_enabled set default true;

-- New regular accounts can read online by default; downloads remain admin-controlled.
create or replace function public.handle_new_user_access()
returns trigger
language plpgsql
security definer
set search_path = public
as '
begin
  insert into public.user_access (user_id, online_reading_enabled, download_enabled)
  values (new.id, true, false)
  on conflict (user_id) do nothing;
  return new;
end;
';

drop trigger if exists on_auth_user_created_user_access on auth.users;
create trigger on_auth_user_created_user_access
after insert on auth.users
for each row execute procedure public.handle_new_user_access();

-- Add missing access records for existing accounts. The one-time migration separately enables online reading for current regular users.
insert into public.user_access (user_id, online_reading_enabled, download_enabled)
select id, true, false from auth.users
on conflict (user_id) do nothing;

create table if not exists public.site_settings (
  id boolean primary key default true check (id = true),
  downloads_enabled boolean not null default true,
  online_reading_enabled boolean not null default true,
  preview_enabled boolean not null default false,
  authors_panel_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Also update existing installations that already have site_settings.
alter table public.site_settings
  add column if not exists online_reading_enabled boolean not null default true;
alter table public.site_settings
  add column if not exists preview_enabled boolean not null default false;
alter table public.site_settings
  add column if not exists authors_panel_enabled boolean not null default true;

insert into public.site_settings (id, downloads_enabled, online_reading_enabled)
values (true, true, true)
on conflict (id) do nothing;

alter table public.admin_users enable row level security;
alter table public.books enable row level security;
alter table public.site_settings enable row level security;
alter table public.user_access enable row level security;

drop policy if exists "Admins can read own record" on public.admin_users;
create policy "Admins can read own record"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Users can read their own access" on public.user_access;
create policy "Users can read their own access"
on public.user_access for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Anyone can view published books" on public.books;
create policy "Anyone can view published books"
on public.books for select to anon, authenticated
using (is_published = true);

drop policy if exists "Admins can manage books" on public.books;
create policy "Admins can manage books"
on public.books for all to authenticated
using (
  exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
)
with check (
  exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
);

drop policy if exists "Anyone can read site settings" on public.site_settings;
create policy "Anyone can read site settings"
on public.site_settings for select to anon, authenticated
using (id = true);

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
on public.site_settings for update to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

grant select on public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;
grant select on public.admin_users to authenticated;
grant select on public.admin_users to service_role;
grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;
revoke all on public.user_access from PUBLIC, anon, authenticated;
grant select on public.user_access to authenticated;
grant select, insert, update, delete on public.user_access to service_role;

-- Server-side book-access Edge Function uses the service role only to read
-- the two application tables needed for availability and download checks.
grant select on public.books to service_role;
grant select on public.site_settings to service_role;
grant select on public.user_access to service_role;

create index if not exists books_published_idx on public.books (is_published);
create index if not exists books_genre_idx on public.books (genre);

-- Public visitors can read covers; only admins can create/update/delete them.
drop policy if exists "Public can read book covers" on storage.objects;
create policy "Public can read book covers"
on storage.objects for select to anon, authenticated
using (bucket_id = 'book-covers');

drop policy if exists "Admins can upload book covers" on storage.objects;
create policy "Admins can upload book covers"
on storage.objects for insert to authenticated
with check (bucket_id = 'book-covers' and exists (
  select 1 from public.admin_users a where a.user_id = (select auth.uid())
));

drop policy if exists "Admins can update book covers" on storage.objects;
create policy "Admins can update book covers"
on storage.objects for update to authenticated
using (bucket_id = 'book-covers' and exists (
  select 1 from public.admin_users a where a.user_id = (select auth.uid())
))
with check (bucket_id = 'book-covers' and exists (
  select 1 from public.admin_users a where a.user_id = (select auth.uid())
));

drop policy if exists "Admins can delete book covers" on storage.objects;
create policy "Admins can delete book covers"
on storage.objects for delete to authenticated
using (bucket_id = 'book-covers' and exists (
  select 1 from public.admin_users a where a.user_id = (select auth.uid())
));

-- The book-files bucket must remain PRIVATE. Admins alone can write it.
drop policy if exists "Admins can upload book files" on storage.objects;
create policy "Admins can upload book files"
on storage.objects for insert to authenticated
with check (bucket_id = 'book-files' and exists (
  select 1 from public.admin_users a where a.user_id = (select auth.uid())
));

drop policy if exists "Admins can update book files" on storage.objects;
create policy "Admins can update book files"
on storage.objects for update to authenticated
using (bucket_id = 'book-files' and exists (
  select 1 from public.admin_users a where a.user_id = (select auth.uid())
))
with check (bucket_id = 'book-files' and exists (
  select 1 from public.admin_users a where a.user_id = (select auth.uid())
));

drop policy if exists "Admins can delete book files" on storage.objects;
create policy "Admins can delete book files"
on storage.objects for delete to authenticated
using (bucket_id = 'book-files' and exists (
  select 1 from public.admin_users a where a.user_id = (select auth.uid())
));
