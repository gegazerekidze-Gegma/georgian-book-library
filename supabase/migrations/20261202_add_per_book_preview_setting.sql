-- Add a per-book switch for the five-page preview mode.
-- Existing books default to allowing preview whenever the global preview is enabled.

alter table public.books
  add column if not exists preview_enabled boolean not null default true;
