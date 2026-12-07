-- Admin controls: registration, maintenance, homepage sections, book metadata and temporary user blocks.
alter table public.site_settings
  add column if not exists registration_enabled boolean not null default true,
  add column if not exists maintenance_mode boolean not null default false,
  add column if not exists maintenance_message text not null default 'საიტი დროებით ტექნიკურ სამუშაოებს გადის. გთხოვ, მოგვიანებით დაბრუნდი.',
  add column if not exists show_discovery_panel boolean not null default true,
  add column if not exists show_collections_panel boolean not null default true,
  add column if not exists show_community_link boolean not null default true,
  add column if not exists show_book_author boolean not null default true,
  add column if not exists show_book_genre boolean not null default true,
  add column if not exists show_book_description boolean not null default true,
  add column if not exists show_book_series boolean not null default true,
  add column if not exists show_book_format boolean not null default true,
  add column if not exists show_book_published_date boolean not null default true,
  add column if not exists show_book_publisher boolean not null default true,
  add column if not exists show_book_page_count boolean not null default true,
  add column if not exists show_book_language boolean not null default true,
  add column if not exists show_book_metadata_source boolean not null default true;

alter table public.user_access
  add column if not exists is_blocked boolean not null default false,
  add column if not exists blocked_until timestamptz;

insert into public.site_settings (id)
values (true)
on conflict (id) do nothing;

-- Enforce the registration switch at the Auth database boundary, not only in the form.
create or replace function public.guard_new_user_registration()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  allow_registration boolean;
begin
  select registration_enabled
    into allow_registration
    from public.site_settings
    where id = true;

  if coalesce(allow_registration, true) = false then
    raise exception using
      errcode = 'P0001',
      message = 'REGISTRATION_DISABLED';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_new_user_registration on auth.users;
create trigger guard_new_user_registration
before insert on auth.users
for each row execute function public.guard_new_user_registration();

-- A blocked account cannot use its existing JWT to mutate personal shelves or ratings.
drop policy if exists "Users manage their own book shelf" on public.user_book_shelves;
create policy "Users manage their own book shelf"
on public.user_book_shelves for all to authenticated
using (
  user_id = (select auth.uid())
  and not exists (
    select 1 from public.user_access ua
    where ua.user_id = (select auth.uid())
      and ua.is_blocked = true
      and (ua.blocked_until is null or ua.blocked_until > now())
  )
)
with check (
  user_id = (select auth.uid())
  and not exists (
    select 1 from public.user_access ua
    where ua.user_id = (select auth.uid())
      and ua.is_blocked = true
      and (ua.blocked_until is null or ua.blocked_until > now())
  )
);

drop policy if exists "Users manage their own book ratings" on public.book_ratings;
create policy "Users manage their own book ratings"
on public.book_ratings for all to authenticated
using (
  user_id = (select auth.uid())
  and exists (select 1 from public.books b where b.id = book_id and b.is_published = true)
  and not exists (
    select 1 from public.user_access ua
    where ua.user_id = (select auth.uid())
      and ua.is_blocked = true
      and (ua.blocked_until is null or ua.blocked_until > now())
  )
)
with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.books b where b.id = book_id and b.is_published = true)
  and not exists (
    select 1 from public.user_access ua
    where ua.user_id = (select auth.uid())
      and ua.is_blocked = true
      and (ua.blocked_until is null or ua.blocked_until > now())
  )
);

grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;
grant select on public.user_access to authenticated;
grant select, insert, update, delete on public.user_book_shelves, public.book_ratings to authenticated;
