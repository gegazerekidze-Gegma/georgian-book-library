create or replace function public.publish_due_books()
returns integer
language plpgsql
security definer
set search_path = public, auth, pg_temp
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
    returning b.id, b.title, b.author
  ),
  finished as (
    update public.scheduled_publications sp
    set status = 'published',
        published_at = coalesce(sp.published_at, now())
    from due
    where sp.id = due.id
    returning sp.id
  ),
  notices as (
    insert into public.notifications (recipient_id, title, message, kind)
    select u.id,
           'ახალი წიგნი დაემატა',
           'ბიბლიოთეკაში გამოქვეყნდა „' || p.title || '“' ||
             case when coalesce(p.author,'') <> '' then ' — ' || p.author else '' end || '.',
           'book'
    from published p
    cross join auth.users u
    returning id
  )
  select count(*)::integer into v_published from published;

  return v_published;
end;
$$;

revoke all on function public.publish_due_books() from public, anon, authenticated;
grant execute on function public.publish_due_books() to postgres;

create or replace function public.admin_send_notification(
  p_title text,
  p_message text,
  p_recipient_id uuid default null,
  p_kind text default 'announcement'
)
returns integer
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_count integer := 0;
begin
  if v_user_id is null or not exists (
    select 1 from public.admin_users a where a.user_id = v_user_id
  ) then
    raise exception 'Administrator permission required';
  end if;

  if char_length(btrim(coalesce(p_title,''))) not between 1 and 140
    or char_length(btrim(coalesce(p_message,''))) not between 1 and 2000
    or coalesce(p_kind,'announcement') not in ('announcement','book','system') then
    raise exception 'Invalid notification content';
  end if;

  if p_recipient_id is not null then
    insert into public.notifications (recipient_id, created_by, title, message, kind)
    select u.id, v_user_id, btrim(p_title), btrim(p_message), p_kind
    from auth.users u where u.id = p_recipient_id;
    get diagnostics v_count = row_count;
  else
    insert into public.notifications (recipient_id, created_by, title, message, kind)
    select u.id, v_user_id, btrim(p_title), btrim(p_message), p_kind
    from auth.users u;
    get diagnostics v_count = row_count;
  end if;

  return v_count;
end;
$$;

revoke all on function public.admin_send_notification(text,text,uuid,text) from public, anon;
grant execute on function public.admin_send_notification(text,text,uuid,text) to authenticated;

