-- Fix for book-access Edge Function error 42501
-- Run in Supabase SQL Editor.
-- The Edge Function uses service_role for server-side reads only.

grant select on table public.books to service_role;
grant select on table public.site_settings to service_role;
