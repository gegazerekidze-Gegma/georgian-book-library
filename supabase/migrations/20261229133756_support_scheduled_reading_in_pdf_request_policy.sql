-- Respect scheduled online-reading activation dates when allowing PDF requests.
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
      select 1 from public.user_access ua
      where ua.user_id = (select auth.uid())
        and ua.online_reading_enabled = true
        and ua.download_enabled = false
        and not (ua.is_blocked = true and (ua.blocked_until is null or ua.blocked_until > now()))
    )
    and exists (
      select 1 from public.books b
      where b.id = book_id
        and b.is_published = true
        and b.pdf_request_enabled = true
        and (
          (b.online_reading_schedule_enabled = true
            and b.online_reading_starts_at <= (now() at time zone 'Asia/Tbilisi')::date)
          or
          (coalesce(b.online_reading_schedule_enabled, false) = false
            and b.online_reading_enabled = true)
        )
    )
    and exists (
      select 1 from public.site_settings s
      where s.id = true and s.online_reading_enabled = true
    )
  );
