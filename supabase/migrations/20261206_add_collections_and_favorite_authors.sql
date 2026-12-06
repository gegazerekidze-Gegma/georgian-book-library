-- Curated homepage collections and personal favorite authors.
-- Safe to run more than once in Supabase SQL Editor.

create table if not exists public.book_collections (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0 and length(title) <= 90),
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.book_collection_items (
  collection_id uuid not null references public.book_collections(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (collection_id, book_id)
);

create table if not exists public.favorite_authors (
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (length(trim(author_name)) > 0 and length(author_name) <= 180),
  author_key text not null check (length(trim(author_key)) > 0 and length(author_key) <= 180),
  created_at timestamptz not null default now(),
  primary key (user_id, author_key)
);

create index if not exists book_collections_published_order_idx
  on public.book_collections(is_published, sort_order, created_at desc);
create index if not exists book_collection_items_book_idx
  on public.book_collection_items(book_id, collection_id);
create index if not exists favorite_authors_user_idx
  on public.favorite_authors(user_id, created_at desc);

alter table public.book_collections enable row level security;
alter table public.book_collection_items enable row level security;
alter table public.favorite_authors enable row level security;

drop policy if exists "Anyone can read published book collections" on public.book_collections;
create policy "Anyone can read published book collections"
  on public.book_collections for select to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can manage book collections" on public.book_collections;
create policy "Admins can manage book collections"
  on public.book_collections for all to authenticated
  using (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ));

drop policy if exists "Anyone can read published collection items" on public.book_collection_items;
create policy "Anyone can read published collection items"
  on public.book_collection_items for select to anon, authenticated
  using (
    exists (
      select 1
      from public.book_collections c
      join public.books b on b.id = book_id
      where c.id = collection_id
        and c.is_published = true
        and b.is_published = true
    )
  );

drop policy if exists "Admins can manage collection items" on public.book_collection_items;
create policy "Admins can manage collection items"
  on public.book_collection_items for all to authenticated
  using (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ));

drop policy if exists "Users manage their own favorite authors" on public.favorite_authors;
create policy "Users manage their own favorite authors"
  on public.favorite_authors for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant select on public.book_collections, public.book_collection_items to anon, authenticated;
grant insert, update, delete on public.book_collections, public.book_collection_items to authenticated;
grant select, insert, update, delete on public.favorite_authors to authenticated;
revoke all on public.favorite_authors from PUBLIC, anon;
