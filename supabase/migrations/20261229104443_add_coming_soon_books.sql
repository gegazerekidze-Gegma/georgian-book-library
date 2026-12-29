-- Mark catalogue entries as upcoming additions, optionally with a public release date.
alter table public.books
  add column if not exists coming_soon boolean not null default false,
  add column if not exists coming_soon_date date;

create index if not exists books_coming_soon_date_idx
  on public.books (coming_soon_date)
  where coming_soon = true and is_published = true and deleted_at is null;
