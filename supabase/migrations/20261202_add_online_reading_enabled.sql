-- Add a site-wide switch for online reading.
-- Safe to run on existing installations; new databases also get this column
-- from supabase/schema.sql.

alter table public.site_settings
  add column if not exists online_reading_enabled boolean not null default true;

insert into public.site_settings (id, downloads_enabled, online_reading_enabled)
values (true, true, true)
on conflict (id) do nothing;
