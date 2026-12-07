-- GegaEbooks reader community
-- Run once in Supabase SQL Editor.

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) between 1 and 120),
  author_avatar_url text,
  topic text not null default 'discussion'
    check (topic in ('discussion', 'recommendation', 'review', 'question')),
  title text not null check (char_length(trim(title)) between 3 and 140),
  body text not null check (char_length(trim(body)) between 10 and 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) between 1 and 120),
  author_avatar_url text,
  body text not null check (char_length(trim(body)) between 2 and 1200),
  created_at timestamptz not null default now()
);

create table if not exists public.community_likes (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists community_posts_created_at_idx on public.community_posts (created_at desc);
create index if not exists community_posts_user_id_idx on public.community_posts (user_id);
create index if not exists community_comments_post_created_idx on public.community_comments (post_id, created_at);
create index if not exists community_likes_user_id_idx on public.community_likes (user_id);

alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_likes enable row level security;

grant select on public.community_posts, public.community_comments, public.community_likes to anon, authenticated;
grant insert, update, delete on public.community_posts to authenticated;
grant insert, delete on public.community_comments, public.community_likes to authenticated;

drop policy if exists "Community posts are publicly readable" on public.community_posts;
create policy "Community posts are publicly readable" on public.community_posts for select to anon, authenticated using (true);
drop policy if exists "Readers can create their own posts" on public.community_posts;
create policy "Readers can create their own posts" on public.community_posts for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Readers can edit their own posts" on public.community_posts;
create policy "Readers can edit their own posts" on public.community_posts for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Readers can delete their own posts" on public.community_posts;
create policy "Readers can delete their own posts" on public.community_posts for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Community comments are publicly readable" on public.community_comments;
create policy "Community comments are publicly readable" on public.community_comments for select to anon, authenticated using (true);
drop policy if exists "Readers can create their own comments" on public.community_comments;
create policy "Readers can create their own comments" on public.community_comments for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Readers can delete their own comments" on public.community_comments;
create policy "Readers can delete their own comments" on public.community_comments for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Community likes are publicly readable" on public.community_likes;
create policy "Community likes are publicly readable" on public.community_likes for select to anon, authenticated using (true);
drop policy if exists "Readers can like as themselves" on public.community_likes;
create policy "Readers can like as themselves" on public.community_likes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Readers can remove their own likes" on public.community_likes;
create policy "Readers can remove their own likes" on public.community_likes for delete to authenticated using (auth.uid() = user_id);
