-- Store homepage panel visibility in one extensible JSON object.
-- New panels can register themselves through the data-home-panel HTML attribute;
-- no schema change is needed when another panel is added later.

alter table public.site_settings
  add column if not exists homepage_panels jsonb not null default '{}'::jsonb;

-- Preserve the visibility choices already configured in the previous settings UI.
update public.site_settings
set homepage_panels =
  jsonb_build_object(
    'discovery', coalesce(show_discovery_panel, true),
    'authors', coalesce(authors_panel_enabled, true),
    'collections', coalesce(show_collections_panel, true),
    'community-link', coalesce(show_community_link, true)
  ) || coalesce(homepage_panels, '{}'::jsonb)
where id = true;
