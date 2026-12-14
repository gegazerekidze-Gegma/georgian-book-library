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
    and exists (
      select 1 from public.community_posts p
      where p.id = community_comments.post_id
        and p.moderation_status = 'visible'
    )
  );

