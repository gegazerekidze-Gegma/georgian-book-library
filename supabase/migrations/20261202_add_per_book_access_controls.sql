-- Add per-book access controls for online reading and downloads.
-- Safe to run on an existing Supabase project; each column is added only if missing.

alter table public.books
  add column if not exists online_reading_enabled boolean not null default true;

-- The global site-wide online reading switch was added separately; ensure it exists too.
alter table public.site_settings
  add column if not exists online_reading_enabled boolean not null default true;

insert into public.site_settings (id, downloads_enabled, online_reading_enabled)
values (true, true, true)
on conflict (id) do nothing;
