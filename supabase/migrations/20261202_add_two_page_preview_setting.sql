-- Add a global two-page online preview mode.
-- Defaults to false to preserve the existing full-reading behavior.

alter table public.site_settings
  add column if not exists online_reading_enabled boolean not null default true;

alter table public.site_settings
  add column if not exists preview_enabled boolean not null default false;

insert into public.site_settings (id, downloads_enabled, online_reading_enabled, preview_enabled)
values (true, true, true, false)
on conflict (id) do nothing;
