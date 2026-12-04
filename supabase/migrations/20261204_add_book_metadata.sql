-- Additional bibliographic fields for automatic Open Library / Google Books lookups.
-- Safe to run more than once.
alter table public.books
  add column if not exists publisher text,
  add column if not exists published_date text,
  add column if not exists isbn text,
  add column if not exists language text,
  add column if not exists metadata_source text,
  add column if not exists metadata_source_url text,
  add column if not exists cover_url text;

create index if not exists books_isbn_idx on public.books (isbn) where isbn is not null;

update public.books
set published_date = year
where published_date is null and year is not null and btrim(year) <> '';

notify pgrst, 'reload schema';
