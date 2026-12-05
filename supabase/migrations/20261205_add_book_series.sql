-- Add optional series information to books.
-- Safe to run more than once.
alter table public.books
  add column if not exists series_name text,
  add column if not exists series_number integer;

create index if not exists books_series_order_idx
  on public.books (series_name, series_number)
  where series_name is not null;

notify pgrst, 'reload schema';
