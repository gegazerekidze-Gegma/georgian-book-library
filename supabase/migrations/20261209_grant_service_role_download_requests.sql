-- Allow the trusted book-access Edge Function (service_role) to read
-- request status. This does not grant any access to anon or browser users.
-- Row-level security remains enabled and is bypassed only by service_role.

grant select on table public.download_requests to service_role;
