-- Repair global online-reading and two-page preview settings.
-- Safe to run multiple times. Existing setting values are preserved.

alter table public.books
  add column if not exists online_reading_enabled boolean not null default true;

alter table public.site_settings
  add column if not exists online_reading_enabled boolean not null default true;

alter table public.site_settings
  add column if not exists preview_enabled boolean not null default false;

-- Ensure the singleton settings row exists without overwriting existing values.
insert into public.site_settings
  (id, downloads_enabled, online_reading_enabled, preview_enabled)
values
  (true, true, true, false)
on conflict (id) do nothing;

-- Re-establish the expected admin-only write policy and public read policy.
alter table public.site_settings enable row level security;

drop policy if exists "Anyone can read site settings" on public.site_settings;
create policy "Anyone can read site settings"
on public.site_settings
for select
to anon, authenticated
using (id = true);

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
on public.site_settings
for update
to authenticated
using (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = (select auth.uid())
  )
);

grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;
grant select on public.books to service_role;
grant select on public.site_settings to service_role;
