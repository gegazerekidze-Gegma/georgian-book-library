-- Enable automatic online reading on a selected calendar day (Tbilisi time).
alter table public.books
  add column if not exists online_reading_schedule_enabled boolean not null default false,
  add column if not exists online_reading_starts_at date;

create index if not exists books_online_reading_starts_at_idx
  on public.books (online_reading_starts_at)
  where online_reading_schedule_enabled = true and is_published = true and deleted_at is null;
