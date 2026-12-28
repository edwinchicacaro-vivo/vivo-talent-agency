-- Owner feedback: manual artist profiles, offer fields, category remap.
-- Non-destructive: keeps existing rows, including the test offer.

-- Manual profiles may exist before the artist has an auth account.
alter table public.artist_profiles alter column user_id drop not null;

create index if not exists artist_profiles_email_lower_idx
  on public.artist_profiles (lower(email));

-- Offer fields: only the title stays required.
alter table public.offers alter column description drop not null;
alter table public.offers add column if not exists contract_start_date date;
alter table public.offers add column if not exists contract_end_date date;
alter table public.offers add column if not exists salary text;

-- Map legacy categories onto the new shared list.
update public.artist_profiles
   set main_category = case main_category
     when 'samba_garotas' then 'bailarines'
     when 'musicos_cantantes' then 'musicos'
     when 'acrobatas_circo' then 'acrobatas'
     when 'actores' then 'otro'
     else main_category
   end
 where main_category in ('samba_garotas', 'musicos_cantantes', 'acrobatas_circo', 'actores');

update public.offers
   set category_filter = case category_filter
     when 'samba_garotas' then 'bailarines'
     when 'musicos_cantantes' then 'musicos'
     when 'acrobatas_circo' then 'acrobatas'
     when 'actores' then 'otro'
     else category_filter
   end
 where category_filter in ('samba_garotas', 'musicos_cantantes', 'acrobatas_circo', 'actores');

-- Link a later signup to an existing unclaimed profile with the same email.
create or replace function public.ensure_artist_profile()
returns public.artist_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  jwt_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
  profile public.artist_profiles;
begin
  if uid is null then
    raise exception 'No autenticado';
  end if;

  select * into profile
    from public.artist_profiles
   where user_id = uid
   limit 1;
  if found then
    return profile;
  end if;

  if jwt_email <> '' then
    select * into profile
      from public.artist_profiles
     where user_id is null
       and email is not null
       and lower(email) = jwt_email
     order by created_at asc
     limit 1;
    if found then
      update public.artist_profiles
         set user_id = uid,
             email = coalesce(email, jwt_email)
       where id = profile.id
       returning * into profile;
      return profile;
    end if;
  end if;

  insert into public.artist_profiles (user_id, status, email)
  values (uid, 'nuevo', nullif(jwt_email, ''))
  returning * into profile;
  return profile;
end;
$$;

revoke all on function public.ensure_artist_profile() from public, anon;
grant execute on function public.ensure_artist_profile() to authenticated, service_role;

-- Artists can read files stored by the team under profiles/{artist_id}/...
drop policy if exists artist_photos_select on storage.objects;
drop policy if exists artist_documents_storage_select on storage.objects;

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
