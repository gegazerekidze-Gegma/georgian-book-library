-- Visitor-submitted book issue reports, managed by administrators.
-- Safe to run more than once in Supabase SQL Editor.

create table if not exists public.book_reports (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  book_title text not null check (length(trim(book_title)) between 1 and 200),
  book_author text not null default '' check (length(book_author) <= 180),
  report_type text not null check (report_type in ('file', 'cover', 'metadata', 'other')),
  details text not null check (length(trim(details)) between 5 and 1600),
  reporter_email text not null default '' check (length(reporter_email) <= 254),
  reporter_user_id uuid references auth.users(id) on delete set null,
  status text not null default 'new' check (status in ('new', 'reviewing', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists book_reports_created_idx
  on public.book_reports(created_at desc);
create index if not exists book_reports_status_created_idx
  on public.book_reports(status, created_at desc);
create index if not exists book_reports_book_idx
  on public.book_reports(book_id, created_at desc);

alter table public.book_reports enable row level security;

drop policy if exists "Visitors can submit book reports" on public.book_reports;
create policy "Visitors can submit book reports"
  on public.book_reports for insert to anon, authenticated
  with check (
    (reporter_user_id is null or reporter_user_id = (select auth.uid()))
    and length(trim(book_title)) between 1 and 200
    and length(trim(book_author)) <= 180
    and length(trim(details)) between 5 and 1600
    and length(reporter_email) <= 254
  );

drop policy if exists "Admins can read book reports" on public.book_reports;
create policy "Admins can read book reports"
  on public.book_reports for select to authenticated
  using (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ));

drop policy if exists "Admins can update book reports" on public.book_reports;
create policy "Admins can update book reports"
  on public.book_reports for update to authenticated
  using (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  ));

revoke all on public.book_reports from PUBLIC;
grant insert on public.book_reports to anon, authenticated;
grant select, update on public.book_reports to authenticated;
