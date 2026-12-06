-- Private inventory of the administrator's physical books.
-- Run once in Supabase SQL Editor. Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.physical_books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  genre text not null default 'სხვა',
  year integer check (year is null or year between 1 and 9999),
  page_count integer check (page_count is null or page_count > 0),
  publisher text,
  language text,
  isbn text,
  series_name text,
  series_number integer check (series_number is null or series_number > 0),
  status text not null default 'owned'
    check (status in ('owned','to_read','reading','read','lent','borrowed')),
  condition text not null default 'good'
    check (condition in ('new','like_new','good','worn','damaged')),
  shelf_location text,
  cover_url text,
  description text,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.physical_books enable row level security;

drop policy if exists "Admins can manage physical books" on public.physical_books;
create policy "Admins can manage physical books"
on public.physical_books
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = (select auth.uid())
  )
);

revoke all on public.physical_books from public, anon;
grant select, insert, update, delete on public.physical_books to authenticated;

create index if not exists physical_books_created_at_idx
  on public.physical_books (created_at desc);
create index if not exists physical_books_genre_idx
  on public.physical_books (genre);
create index if not exists physical_books_title_author_idx
  on public.physical_books (title, author);
