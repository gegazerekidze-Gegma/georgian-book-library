-- Allow administrators to delete visitor-submitted book reports and PDF download requests.
-- Deleting an approved download request also removes that per-book entitlement.
-- All deletes are performed through administrator-verified SECURITY DEFINER RPCs.

create or replace function public.admin_delete_book_report(
  p_report_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_id uuid;
begin
  if auth.uid() is null or not exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ) then
    raise exception using errcode = '42501', message = 'ADMIN_PERMISSION_REQUIRED';
  end if;

  delete from public.book_reports
  where id = p_report_id
  returning id into deleted_id;

  if deleted_id is null then
    raise exception using errcode = 'P0002', message = 'BOOK_REPORT_NOT_FOUND';
  end if;

  return deleted_id;
end;
$$;

revoke all on function public.admin_delete_book_report(uuid) from PUBLIC, anon;
grant execute on function public.admin_delete_book_report(uuid) to authenticated;

create or replace function public.admin_delete_download_request(
  p_request_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_id uuid;
begin
  if auth.uid() is null or not exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ) then
    raise exception using errcode = '42501', message = 'ADMIN_PERMISSION_REQUIRED';
  end if;

  delete from public.download_requests
  where id = p_request_id
  returning id into deleted_id;

  if deleted_id is null then
    raise exception using errcode = 'P0002', message = 'DOWNLOAD_REQUEST_NOT_FOUND';
  end if;

  return deleted_id;
end;
$$;

revoke all on function public.admin_delete_download_request(uuid) from PUBLIC, anon;
grant execute on function public.admin_delete_download_request(uuid) to authenticated;
