-- Georgian Book Library: secure Supabase schema
-- Run this in Supabase SQL Editor. Safe to re-run.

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
  cover_path text,
  file_path text,
  file_format text check (file_format in ('PDF', 'EPUB')),
  download_enabled boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.books enable row level security;

-- Remove older versions of these named policies before recreating.
drop policy if exists "Admins can read own record" on public.admin_users;
create policy "Admins can read own record"
on public.admin_users for select to authenticated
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

grant select on public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;
grant select on public.admin_users to authenticated;

create index if not exists books_published_idx on public.books (is_published);
create index if not exists books_genre_idx on public.books (genre);

-- Storage access: book covers are public to read; only admins may upload/change/delete.
drop policy if exists "Public can read book covers" on storage.objects;
create policy "Public can read book covers"
on storage.objects for select to anon, authenticated
using (bucket_id = 'book-covers');

drop policy if exists "Admins can upload book covers" on storage.objects;
create policy "Admins can upload book covers"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'book-covers'
  and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
);

drop policy if exists "Admins can update book covers" on storage.objects;
create policy "Admins can update book covers"
on storage.objects for update to authenticated
using (
  bucket_id = 'book-covers'
  and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
)
with check (
  bucket_id = 'book-covers'
  and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
);

drop policy if exists "Admins can delete book covers" on storage.objects;
create policy "Admins can delete book covers"
on storage.objects for delete to authenticated
using (
  bucket_id = 'book-covers'
  and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
);

-- Private book files: only admins can upload/change/delete.
drop policy if exists "Admins can upload book files" on storage.objects;
create policy "Admins can upload book files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'book-files'
  and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
);

drop policy if exists "Admins can update book files" on storage.objects;
create policy "Admins can update book files"
on storage.objects for update to authenticated
using (
  bucket_id = 'book-files'
  and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
)
with check (
  bucket_id = 'book-files'
  and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
);

drop policy if exists "Admins can delete book files" on storage.objects;
create policy "Admins can delete book files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'book-files'
  and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
);

-- Note: Private file download/online reading should be provided by an authenticated
-- server endpoint that checks books.is_published and the relevant download setting,
-- then issues a short-lived signed URL. Never make book-files a public bucket.
