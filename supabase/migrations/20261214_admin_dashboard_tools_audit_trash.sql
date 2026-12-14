alter table public.books
  add column if not exists deleted_at timestamptz;

create table if not exists public.admin_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  entity_table text not null,
  entity_id text,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  summary text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_log_created_at_idx
  on public.admin_audit_log (created_at desc);
create index if not exists admin_audit_log_entity_idx
  on public.admin_audit_log (entity_table, entity_id);

alter table public.admin_audit_log enable row level security;

drop policy if exists "Admins can read admin audit log" on public.admin_audit_log;
create policy "Admins can read admin audit log"
  on public.admin_audit_log for select
  to authenticated
  using (exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid())
  ));

drop policy if exists "Admins can insert admin audit log" on public.admin_audit_log;
create policy "Admins can insert admin audit log"
  on public.admin_audit_log for insert
  to authenticated
  with check (exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid())
  ));

grant select, insert on public.admin_audit_log to authenticated;

create or replace function public.audit_admin_change()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_old jsonb := '{}'::jsonb;
  v_new jsonb := '{}'::jsonb;
  v_row jsonb := '{}'::jsonb;
  v_id text;
  v_summary text;
  v_action text := TG_OP;
begin
  if v_actor is null or not exists (
    select 1 from public.admin_users a where a.user_id = v_actor
  ) then
    if TG_OP = 'DELETE' then return old; else return new; end if;
  end if;

  if TG_OP in ('UPDATE','DELETE') then v_old := to_jsonb(old); end if;
  if TG_OP in ('INSERT','UPDATE') then v_new := to_jsonb(new); end if;
  v_row := case when TG_OP = 'DELETE' then v_old else v_new end;

  v_id := coalesce(v_row->>'id', v_row->>'user_id', v_row->>'post_id', v_row->>'book_id');
  v_summary := coalesce(
    v_row->>'title',
    v_row->>'book_title',
    v_row->>'author_name',
    v_row->>'email',
    v_row->>'name',
    TG_TABLE_NAME
  );

  insert into public.admin_audit_log(actor_id, entity_table, entity_id, action, summary, details)
  values (
    v_actor,
    TG_TABLE_NAME,
    v_id,
    v_action,
    left(coalesce(v_summary,''), 240),
    jsonb_build_object(
      'before', case when TG_OP in ('UPDATE','DELETE') then
        jsonb_strip_nulls(jsonb_build_object(
          'title',v_old->>'title','author',v_old->>'author',
          'genre',v_old->>'genre','is_published',v_old->'is_published',
          'deleted_at',v_old->>'deleted_at','status',v_old->>'status',
          'moderation_status',v_old->>'moderation_status'
        )) else null end,
      'after', case when TG_OP in ('INSERT','UPDATE') then
        jsonb_strip_nulls(jsonb_build_object(
          'title',v_new->>'title','author',v_new->>'author',
          'genre',v_new->>'genre','is_published',v_new->'is_published',
          'deleted_at',v_new->>'deleted_at','status',v_new->>'status',
          'moderation_status',v_new->>'moderation_status'
        )) else null end
    )
  );

  if TG_OP = 'DELETE' then return old; else return new; end if;
end;
$$;

drop trigger if exists admin_audit_books on public.books;
create trigger admin_audit_books
  after insert or update or delete on public.books
  for each row execute function public.audit_admin_change();

drop trigger if exists admin_audit_reports on public.book_reports;
create trigger admin_audit_reports
  after update or delete on public.book_reports
  for each row execute function public.audit_admin_change();

drop trigger if exists admin_audit_download_requests on public.download_requests;
create trigger admin_audit_download_requests
  after update on public.download_requests
  for each row execute function public.audit_admin_change();

drop trigger if exists admin_audit_community_posts on public.community_posts;
create trigger admin_audit_community_posts
  after update or delete on public.community_posts
  for each row execute function public.audit_admin_change();

drop trigger if exists admin_audit_community_comments on public.community_comments;
create trigger admin_audit_community_comments
  after update or delete on public.community_comments
  for each row execute function public.audit_admin_change();

drop trigger if exists admin_audit_scheduled_publications on public.scheduled_publications;
create trigger admin_audit_scheduled_publications
  after insert or update or delete on public.scheduled_publications
  for each row execute function public.audit_admin_change();

create or replace function public.get_admin_dashboard_summary()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_result jsonb;
begin
  if v_uid is null or not exists (
    select 1 from public.admin_users a where a.user_id = v_uid
  ) then
    raise exception 'admin access required' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'books_total', (select count(*) from public.books where deleted_at is null),
    'books_published', (select count(*) from public.books where deleted_at is null and is_published = true),
    'books_drafts', (select count(*) from public.books where deleted_at is null and is_published = false),
    'books_trashed', (select count(*) from public.books where deleted_at is not null),
    'users_total', (select count(*) from auth.users),
    'users_new_7d', (select count(*) from auth.users where created_at >= now() - interval '7 days'),
    'users_active_7d', (select count(*) from public.user_activity where last_seen_at >= now() - interval '7 days'),
    'reports_new', (select count(*) from public.book_reports where status = 'new'),
    'download_requests_pending', (select count(*) from public.download_requests where status = 'pending'),
    'posts_hidden', (select count(*) from public.community_posts where moderation_status = 'hidden'),
    'comments_hidden', (select count(*) from public.community_comments where moderation_status = 'hidden'),
    'scheduled_publications', (select count(*) from public.scheduled_publications where status = 'scheduled'),
    'notifications_total', (select count(*) from public.notifications),
    'book_views_total', (select count(*) from public.book_activity where event_type = 'view'),
    'book_reads_total', (select count(*) from public.book_activity where event_type = 'read'),
    'book_downloads_total', (select count(*) from public.book_activity where event_type = 'download')
  ) into v_result;

  return v_result;
end;
$$;

revoke all on function public.get_admin_dashboard_summary() from public;
revoke all on function public.get_admin_dashboard_summary() from anon;
grant execute on function public.get_admin_dashboard_summary() to authenticated;

