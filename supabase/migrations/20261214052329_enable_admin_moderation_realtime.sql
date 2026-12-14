-- Include community content moderation events in the admin realtime inbox.
-- The frontend already subscribes to both tables in startAdminInboxRealtime().
alter publication supabase_realtime add table public.community_posts;
alter publication supabase_realtime add table public.community_comments;
