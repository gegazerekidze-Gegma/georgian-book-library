-- Add a globally shared visual skin setting for GegaEbooks.
-- Safe to run multiple times. Existing site settings are preserved.

alter table public.site_settings
  add column if not exists active_skin text not null default 'classic';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'site_settings_active_skin_check'
      and conrelid = 'public.site_settings'::regclass
  ) then
    alter table public.site_settings
      add constraint site_settings_active_skin_check
      check (active_skin in ('classic','library'));
  end if;
end $$;

insert into public.site_settings (id, active_skin)
values (true, 'classic')
on conflict (id) do nothing;

grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;
