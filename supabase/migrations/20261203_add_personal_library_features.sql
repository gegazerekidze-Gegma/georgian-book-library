-- Personal bookshelf, reading progress and user ratings.
-- Safe to run more than once in Supabase SQL Editor.
create table if not exists public.user_book_shelves (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  shelf_status text not null default 'want_to_read' check (shelf_status in ('want_to_read','reading','read')),
  progress_page integer not null default 0 check (progress_page >= 0),
  total_pages integer check (total_pages is null or total_pages > 0),
  progress_percent numeric(5,2) not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  reader_cfi text,
  updated_at timestamptz not null default now(),
  primary key (user_id,book_id)
);
create table if not exists public.book_ratings (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id,book_id)
);
create index if not exists user_book_shelves_user_status_idx on public.user_book_shelves(user_id,shelf_status,updated_at desc);
create index if not exists book_ratings_book_idx on public.book_ratings(book_id);
alter table public.user_book_shelves enable row level security;
alter table public.book_ratings enable row level security;
drop policy if exists "Users manage their own book shelf" on public.user_book_shelves;
create policy "Users manage their own book shelf" on public.user_book_shelves
for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists "Users manage their own book ratings" on public.book_ratings;
create policy "Users manage their own book ratings" on public.book_ratings for all to authenticated
using(user_id=(select auth.uid()) and exists(select 1 from public.books b where b.id=book_id and b.is_published=true))
with check(user_id=(select auth.uid()) and exists(select 1 from public.books b where b.id=book_id and b.is_published=true));
grant select,insert,update,delete on public.user_book_shelves to authenticated;
grant select,insert,update,delete on public.book_ratings to authenticated;
revoke all on public.user_book_shelves,public.book_ratings from PUBLIC,anon;
create or replace view public.book_rating_summary as
select r.book_id,round(avg(r.rating)::numeric,1) as average_rating,count(*)::integer as rating_count
from public.book_ratings r join public.books b on b.id=r.book_id
where b.is_published=true group by r.book_id;
grant select on public.book_rating_summary to anon,authenticated;
