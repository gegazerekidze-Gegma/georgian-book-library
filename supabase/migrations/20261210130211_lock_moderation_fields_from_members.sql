drop policy if exists "Readers can create their own posts" on public.community_posts;
create policy "Readers can create their own posts"
  on public.community_posts for insert to authenticated
  with check (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked(auth.uid())
    and moderation_status = 'visible'
    and moderated_at is null
    and moderated_by is null
    and moderation_note is null
  );

drop policy if exists "Readers can edit their own posts" on public.community_posts;
create policy "Readers can edit their own posts"
  on public.community_posts for update to authenticated
  using (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked(auth.uid())
    and moderation_status = 'visible'
  )
  with check (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked(auth.uid())
    and moderation_status = 'visible'
    and moderated_at is null
    and moderated_by is null
    and moderation_note is null
  );

drop policy if exists "Readers can create their own comments" on public.community_comments;
create policy "Readers can create their own comments"
  on public.community_comments for insert to authenticated
  with check (
    auth.uid() = user_id
    and not public.is_user_temporarily_blocked(auth.uid())
    and moderation_status = 'visible'
    and moderated_at is null
    and moderated_by is null
    and moderation_note is null
  );

