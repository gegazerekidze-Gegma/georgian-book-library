-- Store a dedicated PDF copy for per-book download approvals.
-- The original file_path remains the source for online reading.

alter table public.books
  add column if not exists download_file_path text;

comment on column public.books.download_file_path is
  'Private book-files storage path for the dedicated PDF delivered after a per-book download request is approved';
