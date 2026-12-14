-- GegaEbooks growth tools: reader notifications, moderation, analytics and scheduled publishing.

-- 1) User notifications. The browser can only read and mark its own notifications.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  title text not null check (char_length(btrim(title)) between 1 and 140),
  message text not null check (char_length(btrim(message)) between 1 and 2000),
  kind text not null default 'announcement'
    check (kind in ('announcement', 'book', 'system')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_recipient_created_idx
  on public.notifications (recipient_id, created_at desc);
create index if not exists notifications_recipient_unread_idx
  on public.notifications (recipient_id, created_at desc)
  where is_read = false;

alter table public.notifications enable row level security;
revoke all on public.notifications from public, anon, authenticated;
grant select, insert, delete on public.notifications to authenticated;
grant update (is_read) on public.notifications to authenticated;

drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications"
  on public.notifications for select to authenticated
  using (recipient_id = (select auth.uid()));

drop policy if exists "Users mark own notifications read" on public.notifications;
create policy "Users mark own notifications read"
  on public.notifications for update to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

drop policy if exists "Admins manage all notifications" on public.notifications;
create policy "Admins manage all notifications"
  on public.notifications for all to authenticated
  using (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ));

-- 2) Scheduled book releases.
create table if not exists public.scheduled_publications (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null unique references public.books(id) on delete cascade,
  scheduled_at timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'published', 'cancelled')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists scheduled_publications_due_idx
  on public.scheduled_publications (scheduled_at)
  where status = 'scheduled';

alter table public.scheduled_publications enable row level security;
revoke all on public.scheduled_publications from public, anon, authenticated;
grant select, insert, update, delete on public.scheduled_publications to authenticated;

drop policy if exists "Admins manage scheduled publications" on public.scheduled_publications;
create policy "Admins manage scheduled publications"
  on public.scheduled_publications for all to authenticated
  using (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ));

create or replace function public.publish_due_books()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_published integer := 0;
begin
  with due as (
    select sp.book_id, sp.id
    from public.scheduled_publications sp
    where sp.status = 'scheduled'
      and sp.scheduled_at <= now()
    for update
  ),
  published as (
    update public.books b
    set is_published = true,
        updated_at = now()
    from due
    where b.id = due.book_id
      and b.is_published = false
    returning b.id
  ),
  finished as (
    update public.scheduled_publications sp
    set status = 'published',
        published_at = coalesce(sp.published_at, now())
    from due
    where sp.id = due.id
    returning sp.id
  )
  select count(*)::integer into v_published from published;

  return v_published;
end;
$$;

revoke all on function public.publish_due_books() from public;
grant execute on function public.publish_due_books() to anon, authenticated;

-- Supabase-managed pg_cron runs the release queue even when nobody has the site open.
create extension if not exists pg_cron;
do $$
begin
  if exists (select 1 from cron.job where jobname = 'gegaebooks-publish-due-books') then
    perform cron.unschedule('gegaebooks-publish-due-books');
  end if;
  perform cron.schedule(
    'gegaebooks-publish-due-books',
    '* * * * *',
    'select public.publish_due_books();'
  );
end;
$$;

-- 3) Community moderation metadata.
alter table public.community_posts
  add column if not exists moderation_status text not null default 'visible'
    check (moderation_status in ('visible', 'hidden')),
  add column if not exists moderated_at timestamptz,
  add column if not exists moderated_by uuid references auth.users(id) on delete set null,
  add column if not exists moderation_note text;

alter table public.community_comments
  add column if not exists moderation_status text not null default 'visible'
    check (moderation_status in ('visible', 'hidden')),
  add column if not exists moderated_at timestamptz,
  add column if not exists moderated_by uuid references auth.users(id) on delete set null,
  add column if not exists moderation_note text;

drop policy if exists "Community posts are publicly readable" on public.community_posts;
create policy "Community posts are publicly readable"
  on public.community_posts for select to anon, authenticated
  using (moderation_status = 'visible');

drop policy if exists "Community comments are publicly readable" on public.community_comments;
create policy "Community comments are publicly readable"
  on public.community_comments for select to anon, authenticated
  using (
    moderation_status = 'visible'
    and exists (
      select 1 from public.community_posts p
      where p.id = community_comments.post_id
        and p.moderation_status = 'visible'
    )
  );

drop policy if exists "Admins moderate community posts" on public.community_posts;
create policy "Admins moderate community posts"
  on public.community_posts for all to authenticated
  using (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ));

drop policy if exists "Admins moderate community comments" on public.community_comments;
create policy "Admins moderate community comments"
  on public.community_comments for all to authenticated
  using (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ));

grant update on public.community_posts, public.community_comments to authenticated;

-- 4) Admin analytics. Returns aggregate data only; the function checks admin membership.
create or replace function public.get_admin_analytics(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_days integer := greatest(1, least(coalesce(p_days, 30), 3650));
  v_since timestamptz;
  v_top_books jsonb;
  v_top_genres jsonb;
  v_daily_activity jsonb;
begin
  if v_user_id is null or not exists (
    select 1 from public.admin_users a where a.user_id = v_user_id
  ) then
    raise exception 'Administrator permission required';
  end if;

  v_since := now() - make_interval(days => v_days);

  select coalesce(jsonb_agg(r.book_data order by r.activity_score desc, r.title asc), '[]'::jsonb)
  into v_top_books
  from (
    select
      b.title,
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

  select coalesce(jsonb_agg(g.genre_data order by g.score desc, g.genre asc), '[]'::jsonb)
  into v_top_genres
  from (
    select
      coalesce(nullif(btrim(b.genre), ''), 'სხვა') as genre,
      jsonb_build_object(
        'genre', coalesce(nullif(btrim(b.genre), ''), 'სხვა'),
        'views', count(a.id) filter (where a.event_type = 'view'),
        'downloads', count(a.id) filter (where a.event_type = 'download'),
        'reads', count(a.id) filter (where a.event_type = 'read')
      ) as genre_data,
      count(a.id) as score
    from public.books b
    left join public.book_activity a
      on a.book_id = b.id and a.created_at >= v_since
    where b.is_published = true
    group by coalesce(nullif(btrim(b.genre), ''), 'სხვა')
  ) g;

  select coalesce(jsonb_agg(d.day_data order by d.day_value), '[]'::jsonb)
  into v_daily_activity
  from (
    select
      days.day_value,
      jsonb_build_object(
        'day', to_char(days.day_value, 'YYYY-MM-DD'),
        'views', coalesce(activity.views, 0),
        'downloads', coalesce(activity.downloads, 0),
        'reads', coalesce(activity.reads, 0)
      ) as day_data
    from generate_series(
      date_trunc('day', v_since),
      date_trunc('day', now()),
      interval '1 day'
    ) as days(day_value)
    left join (
      select
        date_trunc('day', a.created_at) as day_value,
        count(*) filter (where a.event_type = 'view')::integer as views,
        count(*) filter (where a.event_type = 'download')::integer as downloads,
        count(*) filter (where a.event_type = 'read')::integer as reads
      from public.book_activity a
      where a.created_at >= v_since
      group by date_trunc('day', a.created_at)
    ) activity on activity.day_value = days.day_value
  ) d;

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
    'top_books', v_top_books,
    'top_genres', v_top_genres,
    'daily_activity', v_daily_activity
  );
end;
$$;

revoke all on function public.get_admin_analytics(integer) from public;
grant execute on function public.get_admin_analytics(integer) to authenticated;

-- Make the notifications table available to Supabase Realtime where enabled.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'notifications'
    ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;

