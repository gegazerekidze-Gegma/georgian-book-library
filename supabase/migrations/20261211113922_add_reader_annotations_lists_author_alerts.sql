alter table public.favorite_authors
  add column if not exists notify_new_books boolean not null default true;

create index if not exists favorite_authors_author_alerts_idx
  on public.favorite_authors (author_key)
  where notify_new_books = true;

create table if not exists public.user_book_annotations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  annotation_type text not null check (annotation_type in ('bookmark','quote','note')),
  page_number integer check (page_number is null or page_number > 0),
  reader_cfi text,
  quote_text text check (quote_text is null or char_length(quote_text) <= 4000),
  note_text text check (note_text is null or char_length(note_text) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_book_annotations_content_check
    check (annotation_type = 'bookmark' or
      (nullif(btrim(coalesce(quote_text,'')), '') is not null or
       nullif(btrim(coalesce(note_text,'')), '') is not null))
);

create index if not exists user_book_annotations_user_book_created_idx
  on public.user_book_annotations (user_id, book_id, created_at desc);

create unique index if not exists user_book_annotations_unique_bookmark_idx
  on public.user_book_annotations (
    user_id,
    book_id,
    coalesce(page_number, 0),
    coalesce(reader_cfi, '')
  )
  where annotation_type = 'bookmark';

alter table public.user_book_annotations enable row level security;
grant select, insert, update, delete on public.user_book_annotations to authenticated;

drop policy if exists "Users manage their own book annotations" on public.user_book_annotations;
create policy "Users manage their own book annotations"
  on public.user_book_annotations
  for all
  to authenticated
  using (
    user_id = (select auth.uid())
    and not public.is_user_temporarily_blocked((select auth.uid()))
  )
  with check (
    user_id = (select auth.uid())
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

create table if not exists public.user_reading_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 320),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_reading_lists_user_created_idx
  on public.user_reading_lists (user_id, created_at desc);

alter table public.user_reading_lists enable row level security;
grant select, insert, update, delete on public.user_reading_lists to authenticated;

drop policy if exists "Users manage their own reading lists" on public.user_reading_lists;
create policy "Users manage their own reading lists"
  on public.user_reading_lists
  for all
  to authenticated
  using (
    user_id = (select auth.uid())
    and not public.is_user_temporarily_blocked((select auth.uid()))
  )
  with check (
    user_id = (select auth.uid())
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

create table if not exists public.user_reading_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.user_reading_lists(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  constraint user_reading_list_items_unique_book unique (list_id, book_id)
);

create index if not exists user_reading_list_items_list_position_idx
  on public.user_reading_list_items (list_id, position, created_at);

alter table public.user_reading_list_items enable row level security;
grant select, insert, update, delete on public.user_reading_list_items to authenticated;

drop policy if exists "Users manage items in their own reading lists" on public.user_reading_list_items;
create policy "Users manage items in their own reading lists"
  on public.user_reading_list_items
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.user_reading_lists l
      where l.id = list_id
        and l.user_id = (select auth.uid())
    )
    and not public.is_user_temporarily_blocked((select auth.uid()))
  )
  with check (
    exists (
      select 1
      from public.user_reading_lists l
      where l.id = list_id
        and l.user_id = (select auth.uid())
    )
    and not public.is_user_temporarily_blocked((select auth.uid()))
  );

create or replace function public.notify_favorite_author_new_book()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.is_published is true
     and (tg_op = 'INSERT' or old.is_published is distinct from true) then
    insert into public.notifications (recipient_id, title, message, kind)
    select
      fa.user_id,
      'ახალი წიგნი საყვარელი ავტორისგან',
      left(
        new.author || ' — „' || new.title ||
        '“ დაემატა GegaEbooks-ის ბიბლიოთეკას.',
        2000
      ),
      'book'
    from public.favorite_authors fa
    where fa.notify_new_books is true
      and lower(regexp_replace(btrim(fa.author_name), '\s+', ' ', 'g')) =
          lower(regexp_replace(btrim(new.author), '\s+', ' ', 'g'));
  end if;
  return new;
end;
$$;

revoke all on function public.notify_favorite_author_new_book() from public, anon, authenticated;

drop trigger if exists notify_favorite_author_new_book on public.books;
create trigger notify_favorite_author_new_book
  after insert or update of is_published on public.books
  for each row
  execute function public.notify_favorite_author_new_book();

