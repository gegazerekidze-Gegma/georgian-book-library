-- Enable both book permissions for the administrator account.
-- Safe to run more than once; does not change the administrator role.
insert into public.user_access (user_id, online_reading_enabled, download_enabled, updated_at)
select id, true, true, now()
from auth.users
where lower(email) = lower('gegazerekidze@gmail.com')
on conflict (user_id) do update
set online_reading_enabled = true,
    download_enabled = true,
    updated_at = now();
