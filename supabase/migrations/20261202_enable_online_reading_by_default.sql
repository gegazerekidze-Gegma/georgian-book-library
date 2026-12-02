-- Enable online reading by default for ordinary users.
-- Run this migration ONCE in the Supabase SQL Editor.
-- Downloads remain disabled until an administrator enables them.
-- Administrator accounts are excluded; their existing admin access is unchanged.

alter table public.user_access
  alter column online_reading_enabled set default true;

create or replace function public.handle_new_user_access()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_access (
    user_id,
    online_reading_enabled,
    download_enabled
  )
  values (new.id, true, false)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Enable online reading for already registered ordinary users once.
update public.user_access ua
set online_reading_enabled = true,
    updated_at = now()
from auth.users u
where ua.user_id = u.id
  and not exists (
    select 1
    from public.admin_users a
    where a.user_id = u.id
  );

-- Ensure every existing auth account has an access row; no download is granted.
insert into public.user_access (
  user_id,
  online_reading_enabled,
  download_enabled
)
select u.id, true, false
from auth.users u
where not exists (
  select 1
  from public.admin_users a
  where a.user_id = u.id
)
on conflict (user_id) do nothing;
