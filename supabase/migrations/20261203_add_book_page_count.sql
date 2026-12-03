-- Store the number of pages for each book.
-- Safe to run more than once.
alter table public.books
  add column if not exists page_count integer;
