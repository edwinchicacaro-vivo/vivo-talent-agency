-- Permanent artist deletion is superadmin-only. The function checks the role itself.
-- Related rows cascade from artist_profiles. If the artist has an auth account, it is deleted too,
-- unless that account belongs to the team.

create or replace function public.delete_artist_permanently(p_artist_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_photos text[];
  v_cv text;
  v_docs text[];
begin
  if public.is_superadmin() is not true then
    raise exception 'Solo un superadministrador puede eliminar un artista definitivamente.';
  end if;

  select user_id, photos, cv_url
    into v_user, v_photos, v_cv
  from public.artist_profiles
  where id = p_artist_id;

  if not found then
    raise exception 'Artista no encontrado.';
  end if;

  if v_user is not null and exists (select 1 from public.admins where user_id = v_user) then
    raise exception 'No se puede eliminar la cuenta de un miembro del equipo.';
  end if;

  select coalesce(array_agg(file_url), '{}')
    into v_docs
  from public.artist_documents
  where artist_id = p_artist_id
    and file_url is not null;

  if v_user is not null then
    delete from auth.users where id = v_user;
  end if;

  delete from public.artist_profiles where id = p_artist_id;

  return jsonb_build_object(
    'photos', coalesce(to_jsonb(v_photos), '[]'::jsonb),
    'cv_url', v_cv,
    'documents', coalesce(to_jsonb(v_docs), '[]'::jsonb),
    'user_deleted', v_user is not null
  );
end;
$$;

revoke all on function public.delete_artist_permanently(uuid) from public, anon;
grant execute on function public.delete_artist_permanently(uuid) to authenticated;
