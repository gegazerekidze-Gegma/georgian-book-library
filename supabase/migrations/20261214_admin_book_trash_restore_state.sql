alter table public.books
  add column if not exists deleted_was_published boolean not null default false;

create index if not exists books_active_admin_sort_idx
  on public.books (created_at desc) where deleted_at is null;
create index if not exists books_trash_sort_idx
  on public.books (deleted_at desc) where deleted_at is not null;

drop policy if exists "Admins can update admin audit log" on public.admin_audit_log;

