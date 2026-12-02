-- Enable/disable the public authors sidebar from Admin → Settings.
-- Safe to run more than once.
alter table public.site_settings
  add column if not exists authors_panel_enabled boolean not null default true;
