-- Allow administrators to revoke an already-approved, per-book download request.
-- Revocation affects only the user_id + book_id request row; global and account-wide
-- download settings are not changed.

alter table public.download_requests
  drop constraint if exists download_requests_status_check;

alter table public.download_requests
  add constraint download_requests_status_check
  check (status in ('pending', 'approved', 'declined', 'revoked'));

-- The book-access Edge Function checks request status with service_role.
grant select on table public.download_requests to service_role;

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

  if p_decision is null or p_decision not in ('approved', 'declined', 'revoked') then
    raise exception using errcode = '22023', message = 'INVALID_DOWNLOAD_REQUEST_DECISION';
  end if;

  select * into request_row
  from public.download_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'DOWNLOAD_REQUEST_NOT_FOUND';
  end if;

  if p_decision = 'revoked' then
    if request_row.status <> 'approved' then
      raise exception using errcode = 'P0001', message = 'ONLY_APPROVED_DOWNLOAD_REQUESTS_CAN_BE_REVOKED';
    end if;
  else
    if request_row.status <> 'pending' then
      raise exception using errcode = 'P0001', message = 'DOWNLOAD_REQUEST_ALREADY_REVIEWED';
    end if;
  end if;

  -- Approval grants only this user access to this book.
  -- Revocation removes only that same per-book approval.
  -- Account-wide and site-wide permissions are never modified here.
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
