-- Additive covering indexes for foreign keys reported by the performance advisor.
-- Safe to apply live.

create index if not exists admin_notes_author_id_idx
  on public.admin_notes (author_id);

create index if not exists artist_documents_artist_id_idx
  on public.artist_documents (artist_id);

create index if not exists artist_form_config_updated_by_idx
  on public.artist_form_config (updated_by);

create index if not exists artist_groups_created_by_idx
  on public.artist_groups (created_by);

create index if not exists offers_created_by_idx
  on public.offers (created_by);

create index if not exists site_content_updated_by_idx
  on public.site_content (updated_by);
