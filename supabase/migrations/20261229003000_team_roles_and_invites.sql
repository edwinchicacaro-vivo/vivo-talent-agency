-- Team roles and admin-created accounts.
-- Existing admins become superadmin. The director row stays superadmin.
-- Lectura can view. Editor and superadmin can change artist data.
-- Only superadmin can manage the Equipo roster.

alter table public.admins
  add column if not exists role text;

update public.admins
   set role = 'superadmin'
 where role is null
    or role not in ('superadmin', 'editor', 'lectura');

update public.admins
   set role = 'superadmin'
 where lower(email) = 'director@vivoentretenimiento.co';

alter table public.admins
  alter column role set default 'editor';

alter table public.admins
  alter column role set not null;

alter table public.admins
  drop constraint if exists admins_role_check;

alter table public.admins
  add constraint admins_role_check
  check (role in ('superadmin', 'editor', 'lectura'));

create or replace function public.admin_role()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  confirmed_email text;
  found_role text;
begin
  if uid is null then
    return null;
  end if;

  select lower(u.email) into confirmed_email
    from auth.users u
   where u.id = uid
     and u.email_confirmed_at is not null;

  if confirmed_email is null or confirmed_email = '' then
    return null;
  end if;

  select a.role into found_role
    from public.admins a
   where a.user_id = uid
      or lower(a.email) = confirmed_email
   order by case when a.user_id = uid then 0 else 1 end
   limit 1;

  return found_role;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.admin_role() is not null;
$$;

create or replace function public.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.admin_role() = 'superadmin';
$$;

create or replace function public.can_edit()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.admin_role() in ('superadmin', 'editor');
$$;

revoke all on function public.admin_role() from public, anon;
revoke all on function public.is_superadmin() from public, anon;
revoke all on function public.can_edit() from public, anon;
grant execute on function public.admin_role() to authenticated, service_role;
grant execute on function public.is_superadmin() to authenticated, service_role;
grant execute on function public.can_edit() to authenticated, service_role;

create or replace function public.claim_admin()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  confirmed_email text;
begin
  if uid is null then
    return false;
  end if;

  select lower(u.email) into confirmed_email
    from auth.users u
   where u.id = uid
     and u.email_confirmed_at is not null;

  if confirmed_email is null or confirmed_email = '' then
    return false;
  end if;

  update public.admins
     set user_id = uid
   where lower(email) = confirmed_email
     and (user_id is null or user_id = uid);

  return public.is_admin();
end;
$$;

drop policy if exists admins_admin_all on public.admins;
drop policy if exists admins_admin_insert on public.admins;
drop policy if exists admins_admin_delete on public.admins;
drop policy if exists admins_admin_update on public.admins;

create policy admins_admin_all
  on public.admins for select to authenticated
  using ((select public.is_superadmin()));

create policy admins_admin_insert
  on public.admins for insert to authenticated
  with check ((select public.is_superadmin()));

create policy admins_admin_update
  on public.admins for update to authenticated
  using ((select public.is_superadmin()))
  with check ((select public.is_superadmin()));

create policy admins_admin_delete
  on public.admins for delete to authenticated
  using ((select public.is_superadmin()));

create or replace function private.protect_admin_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  jwt_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
begin
  if old.user_id = uid or (jwt_email <> '' and lower(old.email) = jwt_email) then
    raise exception 'No puedes quitarte el acceso a ti mismo';
  end if;
  if old.role = 'superadmin'
     and (select count(*) from public.admins where role = 'superadmin') <= 1 then
    raise exception 'No puedes quitar al último superadmin';
  end if;
  return old;
end;
$$;

create or replace function private.protect_admin_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  jwt_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
begin
  if new.role is distinct from old.role
     and (old.user_id = uid or (jwt_email <> '' and lower(old.email) = jwt_email)) then
    raise exception 'No puedes cambiar tu propio rol';
  end if;
  if old.role = 'superadmin'
     and new.role is distinct from 'superadmin'
     and (select count(*) from public.admins where role = 'superadmin') <= 1 then
    raise exception 'No puedes degradar al último superadmin';
  end if;
  return new;
end;
$$;

drop trigger if exists admins_protect_update on public.admins;
create trigger admins_protect_update
before update on public.admins
for each row execute function private.protect_admin_update();

drop function if exists public.list_team_members();

create function public.list_team_members()
returns table (
  id uuid,
  email text,
  name text,
  role text,
  user_id uuid,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  accepted boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_superadmin() then
    raise exception 'Solo un superadmin puede ver el equipo';
  end if;

  return query
  select
    a.id,
    a.email,
    a.name,
    a.role,
    coalesce(a.user_id, u.id),
    a.created_at,
    u.last_sign_in_at,
    (u.last_sign_in_at is not null) as accepted
  from public.admins a
  left join auth.users u
    on u.id = a.user_id
    or lower(u.email) = lower(a.email)
  order by a.created_at asc;
end;
$$;

revoke all on function public.list_team_members() from public, anon;
grant execute on function public.list_team_members() to authenticated, service_role;

-- Artist and team data: any confirmed team member can read.
-- Only superadmin and editor can write. Artists keep access to their own rows.

drop policy if exists artist_profiles_select_own on public.artist_profiles;
drop policy if exists artist_profiles_insert_own on public.artist_profiles;
drop policy if exists artist_profiles_update_own on public.artist_profiles;
drop policy if exists artist_profiles_admin_all on public.artist_profiles;

create policy artist_profiles_select_own
  on public.artist_profiles for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

create policy artist_profiles_insert_own
  on public.artist_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id or (select public.can_edit()));

create policy artist_profiles_update_own
  on public.artist_profiles for update to authenticated
  using ((select auth.uid()) = user_id or (select public.can_edit()))
  with check ((select auth.uid()) = user_id or (select public.can_edit()));

create policy artist_profiles_admin_all
  on public.artist_profiles for delete to authenticated
  using ((select public.can_edit()));

drop policy if exists artist_documents_select_own on public.artist_documents;
drop policy if exists artist_documents_insert_own on public.artist_documents;
drop policy if exists artist_documents_update_own on public.artist_documents;
drop policy if exists artist_documents_delete_own on public.artist_documents;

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
    (select public.can_edit())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy artist_documents_update_own
  on public.artist_documents for update to authenticated
  using (
    (select public.can_edit())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  )
  with check (
    (select public.can_edit())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy artist_documents_delete_own
  on public.artist_documents for delete to authenticated
  using (
    (select public.can_edit())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

drop policy if exists admin_notes_admin_all on public.admin_notes;
drop policy if exists admin_notes_select on public.admin_notes;
drop policy if exists admin_notes_write on public.admin_notes;
drop policy if exists admin_notes_update on public.admin_notes;
drop policy if exists admin_notes_delete on public.admin_notes;

create policy admin_notes_select
  on public.admin_notes for select to authenticated
  using ((select public.is_admin()));

create policy admin_notes_write
  on public.admin_notes for insert to authenticated
  with check ((select public.can_edit()));

create policy admin_notes_update
  on public.admin_notes for update to authenticated
  using ((select public.can_edit()))
  with check ((select public.can_edit()));

create policy admin_notes_delete
  on public.admin_notes for delete to authenticated
  using ((select public.can_edit()));

drop policy if exists contracts_select_own on public.contracts;
drop policy if exists contracts_admin_all on public.contracts;
drop policy if exists contracts_admin_insert on public.contracts;
drop policy if exists contracts_admin_update on public.contracts;
drop policy if exists contracts_admin_delete on public.contracts;

create policy contracts_select_own
  on public.contracts for select to authenticated
  using (
    (select public.is_admin())
    or artist_id in (
      select p.id from public.artist_profiles p where p.user_id = (select auth.uid())
    )
  );

create policy contracts_admin_insert
  on public.contracts for insert to authenticated
  with check ((select public.can_edit()));

create policy contracts_admin_update
  on public.contracts for update to authenticated
  using ((select public.can_edit()))
  with check ((select public.can_edit()));

create policy contracts_admin_delete
  on public.contracts for delete to authenticated
  using ((select public.can_edit()));

drop policy if exists offers_admin_write on public.offers;
drop policy if exists offers_admin_update on public.offers;
drop policy if exists offers_admin_delete on public.offers;

create policy offers_admin_write
  on public.offers for insert to authenticated
  with check ((select public.can_edit()));

create policy offers_admin_update
  on public.offers for update to authenticated
  using ((select public.can_edit()))
  with check ((select public.can_edit()));

create policy offers_admin_delete
  on public.offers for delete to authenticated
  using ((select public.can_edit()));

drop policy if exists offer_interests_admin_all on public.offer_interests;
drop policy if exists offer_interests_admin_select on public.offer_interests;

create policy offer_interests_admin_select
  on public.offer_interests for select to authenticated
  using ((select public.is_admin()));

-- Storage: team members can read. Only editors and superadmins can write team files.
drop policy if exists artist_photos_select on storage.objects;
drop policy if exists artist_photos_insert on storage.objects;
drop policy if exists artist_photos_update on storage.objects;
drop policy if exists artist_photos_delete on storage.objects;
drop policy if exists artist_documents_storage_select on storage.objects;
drop policy if exists artist_documents_storage_insert on storage.objects;
drop policy if exists artist_documents_storage_update on storage.objects;
drop policy if exists artist_documents_storage_delete on storage.objects;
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
      or (
        (storage.foldername(name))[1] = 'profiles'
        and (storage.foldername(name))[2] in (
          select p.id::text from public.artist_profiles p where p.user_id = (select auth.uid())
        )
      )
    )
  );

create policy artist_photos_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'artist-photos'
    and (
      (select public.can_edit())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_photos_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'artist-photos'
    and (
      (select public.can_edit())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  )
  with check (
    bucket_id = 'artist-photos'
    and (
      (select public.can_edit())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_photos_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'artist-photos'
    and (
      (select public.can_edit())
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
      or (
        (storage.foldername(name))[1] = 'profiles'
        and (storage.foldername(name))[2] in (
          select p.id::text from public.artist_profiles p where p.user_id = (select auth.uid())
        )
      )
    )
  );

create policy artist_documents_storage_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'artist-documents'
    and (
      (select public.can_edit())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_documents_storage_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'artist-documents'
    and (
      (select public.can_edit())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  )
  with check (
    bucket_id = 'artist-documents'
    and (
      (select public.can_edit())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy artist_documents_storage_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'artist-documents'
    and (
      (select public.can_edit())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy offer_images_insert
  on storage.objects for insert to authenticated
  with check (bucket_id = 'offer-images' and (select public.can_edit()));

create policy offer_images_update
  on storage.objects for update to authenticated
  using (bucket_id = 'offer-images' and (select public.can_edit()))
  with check (bucket_id = 'offer-images' and (select public.can_edit()));

create policy offer_images_delete
  on storage.objects for delete to authenticated
  using (bucket_id = 'offer-images' and (select public.can_edit()));
