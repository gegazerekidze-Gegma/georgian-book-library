-- Manage publisher choices for the administrator's physical book collection.
-- This migration is safe to re-run.

create table if not exists public.physical_book_publishers (
  id uuid primary key default gen_random_uuid(),
  name text not null
    check (char_length(btrim(name)) between 1 and 160),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists physical_book_publishers_name_ci_uidx
  on public.physical_book_publishers (lower(btrim(name)));

alter table public.physical_book_publishers enable row level security;

drop policy if exists "Admins can manage physical book publishers"
  on public.physical_book_publishers;

create policy "Admins can manage physical book publishers"
on public.physical_book_publishers
for all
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

revoke all on public.physical_book_publishers from public, anon;
grant select, insert, update, delete on public.physical_book_publishers to authenticated;

insert into public.physical_book_publishers (name)
select distinct btrim(publisher)
from public.physical_books
where nullif(btrim(publisher), '') is not null
  and not exists (
    select 1
    from public.physical_book_publishers p
    where lower(btrim(p.name)) = lower(btrim(physical_books.publisher))
  );
