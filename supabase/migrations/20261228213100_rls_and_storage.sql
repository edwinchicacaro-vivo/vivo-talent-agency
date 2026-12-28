-- Tighten RLS for artists and admins, and fix storage access.
-- Idempotent where possible.

-- Map leftover workflow values onto the new set.
update public.artist_profiles set status = 'en_revision' where status::text = 'preseleccionado';
update public.artist_profiles set status = 'inactivo' where status::text = 'archivado';

-- Move any leftover profile notes into the private notes table, then clear them.
insert into public.admin_notes (artist_id, body)
select p.id, p.internal_notes
from public.artist_profiles p
where p.internal_notes is not null
  and length(trim(p.internal_notes)) > 0
  and not exists (
    select 1 from public.admin_notes n
    where n.artist_id = p.id and n.body = p.internal_notes
  );

update public.artist_profiles
   set internal_notes = null
 where internal_notes is not null;

-- ---------------------------------------------------------------------------
-- Drop temporary / legacy policies
-- ---------------------------------------------------------------------------
drop policy if exists "allow_all_temp" on public.artist_profiles;
drop policy if exists "Admins pueden ver todo en artist_documents" on public.artist_documents;
drop policy if exists "Artistas pueden eliminar sus propios documentos" on public.artist_documents;
drop policy if exists "Artistas pueden insertar sus propios documentos" on public.artist_documents;
drop policy if exists "Artistas pueden ver sus propios documentos" on public.artist_documents;

drop policy if exists "Admins pueden gestionar documentos" on storage.objects;
drop policy if exists "Admins pueden gestionar fotos" on storage.objects;
drop policy if exists "Artistas pueden eliminar sus documentos" on storage.objects;
drop policy if exists "Artistas pueden eliminar sus fotos" on storage.objects;
drop policy if exists "Artistas pueden subir sus documentos" on storage.objects;
drop policy if exists "Artistas pueden subir sus fotos" on storage.objects;
drop policy if exists "Artistas pueden ver sus documentos" on storage.objects;
drop policy if exists "Artistas pueden ver sus fotos" on storage.objects;

-- Recreate named policies idempotently
drop policy if exists artist_profiles_select_own on public.artist_profiles;
drop policy if exists artist_profiles_insert_own on public.artist_profiles;
drop policy if exists artist_profiles_update_own on public.artist_profiles;
drop policy if exists artist_profiles_admin_all on public.artist_profiles;
drop policy if exists artist_documents_select_own on public.artist_documents;
drop policy if exists artist_documents_insert_own on public.artist_documents;
drop policy if exists artist_documents_update_own on public.artist_documents;
drop policy if exists artist_documents_delete_own on public.artist_documents;
drop policy if exists artist_documents_admin_all on public.artist_documents;
drop policy if exists admins_admin_all on public.admins;
drop policy if exists admin_notes_admin_all on public.admin_notes;
drop policy if exists contracts_select_own on public.contracts;
drop policy if exists contracts_admin_all on public.contracts;
drop policy if exists offers_select_authenticated on public.offers;
drop policy if exists offers_admin_write on public.offers;
drop policy if exists offers_admin_update on public.offers;
drop policy if exists offers_admin_delete on public.offers;
drop policy if exists offer_interests_select_own on public.offer_interests;
drop policy if exists offer_interests_insert_own on public.offer_interests;
drop policy if exists offer_interests_delete_own on public.offer_interests;
drop policy if exists offer_interests_admin_all on public.offer_interests;

alter table public.artist_profiles enable row level security;
alter table public.artist_documents enable row level security;
alter table public.admins enable row level security;
alter table public.admin_notes enable row level security;
alter table public.contracts enable row level security;
alter table public.offers enable row level security;
alter table public.offer_interests enable row level security;

-- artist_profiles
create policy artist_profiles_select_own
  on public.artist_profiles for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

create policy artist_profiles_insert_own
  on public.artist_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id or (select public.is_admin()));

create policy artist_profiles_update_own
  on public.artist_profiles for update to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()))
  with check ((select auth.uid()) = user_id or (select public.is_admin()));

create policy artist_profiles_admin_all
  on public.artist_profiles for delete to authenticated
  using ((select public.is_admin()));

-- artist_documents
create policy artist_documents_select_own
  on public.artist_documents for select to authenticated
  using (
    (select public.is_admin())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy artist_documents_insert_own
  on public.artist_documents for insert to authenticated
  with check (
    (select public.is_admin())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy artist_documents_update_own
  on public.artist_documents for update to authenticated
  using (
    (select public.is_admin())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  )
  with check (
    (select public.is_admin())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy artist_documents_delete_own
  on public.artist_documents for delete to authenticated
  using (
    (select public.is_admin())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

-- admins: only admins can read the roster; writes stay in SQL / service role
create policy admins_admin_all
  on public.admins for select to authenticated
  using ((select public.is_admin()));

-- admin_notes: admins only
create policy admin_notes_admin_all
  on public.admin_notes for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- contracts: artists read their own; admins manage all
create policy contracts_select_own
  on public.contracts for select to authenticated
  using (
    (select public.is_admin())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy contracts_admin_all
  on public.contracts for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- offers: any signed-in artist or admin can read; admins write
create policy offers_select_authenticated
  on public.offers for select to authenticated
  using (true);

create policy offers_admin_write
  on public.offers for insert to authenticated
  with check ((select public.is_admin()));

create policy offers_admin_update
  on public.offers for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy offers_admin_delete
  on public.offers for delete to authenticated
  using ((select public.is_admin()));

-- interest marks
create policy offer_interests_select_own
  on public.offer_interests for select to authenticated
  using (
    (select public.is_admin())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy offer_interests_insert_own
  on public.offer_interests for insert to authenticated
  with check (
    artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy offer_interests_delete_own
  on public.offer_interests for delete to authenticated
  using (
    artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy offer_interests_admin_all
  on public.offer_interests for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Storage buckets
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('offer-images', 'offer-images', true)
on conflict (id) do update set public = excluded.public;

-- Photos stay private; the app uses signed URLs. Documents stay private.

drop policy if exists artist_photos_select on storage.objects;
drop policy if exists artist_photos_insert on storage.objects;
drop policy if exists artist_photos_update on storage.objects;
drop policy if exists artist_photos_delete on storage.objects;
drop policy if exists artist_documents_storage_select on storage.objects;
drop policy if exists artist_documents_storage_insert on storage.objects;
drop policy if exists artist_documents_storage_update on storage.objects;
drop policy if exists artist_documents_storage_delete on storage.objects;
drop policy if exists offer_images_select on storage.objects;
drop policy if exists offer_images_insert on storage.objects;
drop policy if exists offer_images_update on storage.objects;
drop policy if exists offer_images_delete on storage.objects;

create policy artist_photos_select
  on storage.objects for select to authenticated
  using (
    bucket_id = 'artist-photos'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_photos_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'artist-photos'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_photos_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'artist-photos'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  )
  with check (
    bucket_id = 'artist-photos'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_photos_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'artist-photos'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_documents_storage_select
  on storage.objects for select to authenticated
  using (
    bucket_id = 'artist-documents'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_documents_storage_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'artist-documents'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_documents_storage_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'artist-documents'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  )
  with check (
    bucket_id = 'artist-documents'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_documents_storage_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'artist-documents'
    and (
      (select public.is_admin())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy offer_images_select
  on storage.objects for select to authenticated
  using (bucket_id = 'offer-images');

create policy offer_images_insert
  on storage.objects for insert to authenticated
  with check (bucket_id = 'offer-images' and (select public.is_admin()));

create policy offer_images_update
  on storage.objects for update to authenticated
  using (bucket_id = 'offer-images' and (select public.is_admin()))
  with check (bucket_id = 'offer-images' and (select public.is_admin()));

create policy offer_images_delete
  on storage.objects for delete to authenticated
  using (bucket_id = 'offer-images' and (select public.is_admin()));
