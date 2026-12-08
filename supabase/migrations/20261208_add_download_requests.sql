-- User requests for per-account book download permission.
-- Run once in Supabase SQL Editor. Safe to run more than once.

create table if not exists public.download_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  book_title text not null check (length(trim(book_title)) between 1 and 240),
  book_author text not null default '' check (length(book_author) <= 180),
  requester_email text not null default '' check (length(requester_email) <= 254),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'declined')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);

create index if not exists download_requests_created_idx
  on public.download_requests(created_at desc);
create index if not exists download_requests_user_book_idx
  on public.download_requests(user_id, book_id, created_at desc);
create index if not exists download_requests_pending_idx
  on public.download_requests(status, created_at desc);

-- A reader can have only one active request for a particular book.
create unique index if not exists download_requests_one_pending_per_book_idx
  on public.download_requests(user_id, book_id)
  where status = 'pending';

alter table public.download_requests enable row level security;

drop policy if exists "Readers can submit their own download requests" on public.download_requests;
create policy "Readers can submit their own download requests"
  on public.download_requests for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and requester_email = coalesce((select auth.jwt() ->> 'email'), '')
    and length(trim(book_title)) between 1 and 240
    and length(book_author) <= 180
    and length(requester_email) <= 254
    and exists (
      select 1
      from public.user_access ua
      where ua.user_id = (select auth.uid())
        and ua.online_reading_enabled = true
        and ua.download_enabled = false
        and not (
          ua.is_blocked = true
          and (ua.blocked_until is null or ua.blocked_until > now())
        )
    )
    and exists (
      select 1
      from public.books b
      where b.id = book_id
        and b.is_published = true
        and b.online_reading_enabled = true
    )
    and exists (
      select 1 from public.site_settings s
      where s.id = true and s.online_reading_enabled = true
    )
  );

drop policy if exists "Readers and admins can view download requests" on public.download_requests;
create policy "Readers and admins can view download requests"
  on public.download_requests for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

revoke all on public.download_requests from PUBLIC, anon;
grant select, insert on public.download_requests to authenticated;

-- Review and entitlement change happen in one database transaction.
-- Only a signed-in administrator can approve or decline a request.
create or replace function public.admin_review_download_request(
  p_request_id uuid,
  p_decision text
)
returns public.download_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  request_row public.download_requests;
begin
  if auth.uid() is null or not exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ) then
    raise exception using errcode = '42501', message = 'ADMIN_PERMISSION_REQUIRED';
  end if;

  if p_decision not in ('approved', 'declined') then
    raise exception using errcode = '22023', message = 'INVALID_DOWNLOAD_REQUEST_DECISION';
  end if;

  select * into request_row
  from public.download_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'DOWNLOAD_REQUEST_NOT_FOUND';
  end if;
  if request_row.status <> 'pending' then
    raise exception using errcode = 'P0001', message = 'DOWNLOAD_REQUEST_ALREADY_REVIEWED';
  end if;

  if p_decision = 'approved' then
    update public.user_access
      set download_enabled = true,
          updated_at = now()
      where user_id = request_row.user_id;

    if not found then
      raise exception using errcode = 'P0001', message = 'USER_ACCESS_RECORD_NOT_FOUND';
    end if;
  end if;

  update public.download_requests
    set status = p_decision,
        reviewed_at = now(),
        reviewed_by = (select auth.uid())
    where id = p_request_id
    returning * into request_row;

  return request_row;
end;
$$;

revoke all on function public.admin_review_download_request(uuid, text) from PUBLIC, anon;
grant execute on function public.admin_review_download_request(uuid, text) to authenticated;

-- Enable live admin notifications for newly created requests and review updates.
do $$
begin
  if exists (
    select 1 from pg_publication where pubname = 'supabase_realtime'
  ) and not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'download_requests'
  ) then
    execute 'alter publication supabase_realtime add table public.download_requests';
  end if;
end;
$$;
