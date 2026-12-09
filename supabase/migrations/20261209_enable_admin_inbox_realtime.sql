-- Enable realtime updates for the administrator inbox badge.
-- Adds both inbox tables to Supabase Realtime when they are available.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if to_regclass('public.book_reports') is not null
      and not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'book_reports'
      ) then
      execute 'alter publication supabase_realtime add table public.book_reports';
    end if;

    if to_regclass('public.download_requests') is not null
      and not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'download_requests'
      ) then
      execute 'alter publication supabase_realtime add table public.download_requests';
    end if;
  end if;
end;
$$;
