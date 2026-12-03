-- Admin analytics for GegaEbooks.
-- Run once in Supabase SQL Editor after the site code is deployed.
-- Historical metrics start accumulating only after this migration is active.

create table if not exists public.book_activity (
  id bigint generated always as identity primary key,
  book_id uuid not null references public.books(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  visitor_key uuid,
  event_type text not null check (event_type in ('view', 'read', 'download')),
  created_at timestamptz not null default now()
);

create index if not exists book_activity_created_idx
  on public.book_activity (created_at desc);
create index if not exists book_activity_book_event_created_idx
  on public.book_activity (book_id, event_type, created_at desc);
create index if not exists book_activity_user_created_idx
  on public.book_activity (user_id, created_at desc);

create table if not exists public.user_activity (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_seen_at timestamptz not null default now()
);

create index if not exists user_activity_last_seen_idx
  on public.user_activity (last_seen_at desc);

alter table public.book_activity enable row level security;
alter table public.user_activity enable row level security;

revoke all on table public.book_activity from public, anon, authenticated;
revoke all on table public.user_activity from public, anon, authenticated;
grant all on table public.book_activity to service_role;
grant all on table public.user_activity to service_role;

create or replace function public.record_book_view(
  p_book_id uuid,
  p_visitor_key uuid default null
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if p_book_id is null then
    return;
  end if;

  if v_user_id is null and p_visitor_key is null then
    return;
  end if;

  if not exists (
    select 1 from public.books b
    where b.id = p_book_id and b.is_published = true
  ) then
    return;
  end if;

  -- Count at most one detail view per book, per signed-in account or browser,
  -- within a rolling 24-hour window.
  if not exists (
    select 1
    from public.book_activity a
    where a.book_id = p_book_id
      and a.event_type = 'view'
      and a.created_at >= now() - interval '24 hours'
      and (
        (v_user_id is not null and a.user_id = v_user_id)
        or
        (v_user_id is null and a.visitor_key = p_visitor_key)
      )
  ) then
    insert into public.book_activity (book_id, user_id, visitor_key, event_type)
    values (p_book_id, v_user_id, p_visitor_key, 'view');
  end if;
end;
$$;

create or replace function public.record_user_activity()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    return;
  end if;

  insert into public.user_activity (user_id, last_seen_at)
  values (v_user_id, now())
  on conflict (user_id)
  do update set last_seen_at = excluded.last_seen_at;
end;
$$;

create or replace function public.get_admin_analytics(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_days integer := greatest(1, least(coalesce(p_days, 30), 3650));
  v_since timestamptz;
  v_top_books jsonb;
begin
  if v_user_id is null or not exists (
    select 1 from public.admin_users a where a.user_id = v_user_id
  ) then
    raise exception 'Administrator permission required';
  end if;

  v_since := now() - make_interval(days => v_days);

  select coalesce(jsonb_agg(r.book_data), '[]'::jsonb)
  into v_top_books
  from (
    select
      jsonb_build_object(
        'book_id', b.id,
        'title', b.title,
        'author', b.author,
        'views', count(a.id) filter (where a.event_type = 'view'),
        'downloads', count(a.id) filter (where a.event_type = 'download'),
        'reads', count(a.id) filter (where a.event_type = 'read')
      ) as book_data,
      (
        count(a.id) filter (where a.event_type = 'view')
        + count(a.id) filter (where a.event_type = 'download')
        + count(a.id) filter (where a.event_type = 'read')
      ) as activity_score
    from public.books b
    left join public.book_activity a
      on a.book_id = b.id and a.created_at >= v_since
    where b.is_published = true
    group by b.id, b.title, b.author
    order by activity_score desc, b.title asc
    limit 10
  ) r;

  return jsonb_build_object(
    'period_days', v_days,
    'registrations_total', (select count(*) from auth.users),
    'registrations_period', (
      select count(*) from auth.users u where u.created_at >= v_since
    ),
    'active_users_period', (
      select count(*) from public.user_activity u where u.last_seen_at >= v_since
    ),
    'views_period', (
      select count(*) from public.book_activity a
      where a.event_type = 'view' and a.created_at >= v_since
    ),
    'downloads_period', (
      select count(*) from public.book_activity a
      where a.event_type = 'download' and a.created_at >= v_since
    ),
    'reads_period', (
      select count(*) from public.book_activity a
      where a.event_type = 'read' and a.created_at >= v_since
    ),
    'views_total', (
      select count(*) from public.book_activity a where a.event_type = 'view'
    ),
    'downloads_total', (
      select count(*) from public.book_activity a where a.event_type = 'download'
    ),
    'top_books', v_top_books
  );
end;
$$;

revoke all on function public.record_book_view(uuid, uuid) from public;
revoke all on function public.record_user_activity() from public;
revoke all on function public.get_admin_analytics(integer) from public;

grant execute on function public.record_book_view(uuid, uuid) to anon, authenticated;
grant execute on function public.record_user_activity() to authenticated;
grant execute on function public.get_admin_analytics(integer) to authenticated;
