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
  maintenance_enabled boolean;
begin
  select registration_enabled, maintenance_mode
    into allow_registration, maintenance_enabled
    from public.site_settings
    where id = true;

  if coalesce(allow_registration, true) = false or coalesce(maintenance_enabled, false) = true then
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


-- Shared predicate for all user-generated content and profile uploads.
create or replace function public.is_user_temporarily_blocked(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_user_id = (select auth.uid())
    and exists (
      select 1
      from public.user_access ua
      where ua.user_id = (select auth.uid())
        and ua.is_blocked = true
        and (ua.blocked_until is null or ua.blocked_until > now())
    );
$$;

revoke all on function public.is_user_temporarily_blocked(uuid) from public;
grant execute on function public.is_user_temporarily_blocked(uuid) to authenticated;

-- A blocked account can still read the public community, but cannot create or edit content.
drop policy if exists "Readers can create their own posts" on public.community_posts;
create policy "Readers can create their own posts"
  on public.community_posts for insert to authenticated
  with check (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

drop policy if exists "Readers can edit their own posts" on public.community_posts;
create policy "Readers can edit their own posts"
  on public.community_posts for update to authenticated
  using (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked((select auth.uid()))
  )
  with check (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

drop policy if exists "Readers can create their own comments" on public.community_comments;
create policy "Readers can create their own comments"
  on public.community_comments for insert to authenticated
  with check (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

drop policy if exists "Readers can like as themselves" on public.community_likes;
create policy "Readers can like as themselves"
  on public.community_likes for insert to authenticated
  with check (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

-- Also block changes to personal favorite-author lists.
drop policy if exists "Users manage their own favorite authors" on public.favorite_authors;
create policy "Users manage their own favorite authors"
  on public.favorite_authors for all to authenticated
  using (
    user_id = (select auth.uid())
    and not public.is_user_temporarily_blocked((select auth.uid()))
  )
  with check (
    user_id = (select auth.uid())
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

-- Authenticated blocked users cannot submit signed-in book reports. Anonymous visitor reports remain available.
drop policy if exists "Visitors can submit book reports" on public.book_reports;
drop policy if exists "Signed-in readers can submit book reports" on public.book_reports;
create policy "Visitors can submit book reports"
  on public.book_reports for insert to anon
  with check (
    reporter_user_id is null
    and length(trim(book_title)) between 1 and 200
    and length(trim(book_author)) <= 180
    and length(trim(details)) between 5 and 1600
    and length(reporter_email) <= 254
  );

create policy "Signed-in readers can submit book reports"
  on public.book_reports for insert to authenticated
  with check (
    (reporter_user_id is null or reporter_user_id = (select auth.uid()))
    and not public.is_user_temporarily_blocked((select auth.uid()))
    and length(trim(book_title)) between 1 and 200
    and length(trim(book_author)) <= 180
    and length(trim(details)) between 5 and 1600
    and length(reporter_email) <= 254
  );

-- Prevent profile photo uploads/updates/deletes while the account is blocked.
drop policy if exists "Users can upload their own avatar" on storage.objects;
create policy "Users can upload their own avatar"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'user-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

drop policy if exists "Users can update their own avatar" on storage.objects;
create policy "Users can update their own avatar"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'user-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not public.is_user_temporarily_blocked((select auth.uid()))
  )
  with check (
    bucket_id = 'user-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

drop policy if exists "Users can delete their own avatar" on storage.objects;
create policy "Users can delete their own avatar"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'user-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );
