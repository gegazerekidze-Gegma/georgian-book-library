-- Per-account permissions for reading and downloading books.
-- Run once in Supabase SQL Editor before deploying the updated Edge Functions.

create table if not exists public.user_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  online_reading_enabled boolean not null default false,
  download_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.user_access enable row level security;

drop policy if exists "Users can read their own access" on public.user_access;
create policy "Users can read their own access"
on public.user_access for select to authenticated
using (user_id = (select auth.uid()));

revoke all on public.user_access from PUBLIC, anon, authenticated;
grant select on public.user_access to authenticated;
grant select, insert, update, delete on public.user_access to service_role;
-- The admin user-management function uses this table to verify administrators.
grant select on public.admin_users to service_role;

create index if not exists user_access_updated_idx on public.user_access (updated_at desc);

create or replace function public.handle_new_user_access()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_access (user_id, online_reading_enabled, download_enabled)
  values (new.id, false, false)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_user_access on auth.users;
create trigger on_auth_user_created_user_access
after insert on auth.users
for each row execute procedure public.handle_new_user_access();

-- Existing accounts receive a locked-down row. No permissions are granted.
insert into public.user_access (user_id, online_reading_enabled, download_enabled)
select id, false, false from auth.users
on conflict (user_id) do nothing;
