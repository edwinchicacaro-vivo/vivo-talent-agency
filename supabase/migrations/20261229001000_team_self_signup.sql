-- Team members create their own accounts. Admins only authorize emails.
-- Admin access requires a confirmed Auth email plus a row in public.admins.

create or replace function public.is_admin()
returns boolean
language plpgsql
stable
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

  return exists (
    select 1
      from public.admins a
     where a.user_id = uid
        or lower(a.email) = confirmed_email
  );
end;
$$;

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

create or replace function public.is_authorized_team_email(check_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.admins a
     where lower(a.email) = lower(trim(check_email))
  );
$$;

revoke all on function public.is_authorized_team_email(text) from public;
grant execute on function public.is_authorized_team_email(text) to anon, authenticated, service_role;

drop policy if exists admins_admin_insert on public.admins;
drop policy if exists admins_admin_delete on public.admins;

create policy admins_admin_insert
  on public.admins for insert to authenticated
  with check ((select public.is_admin()));

create policy admins_admin_delete
  on public.admins for delete to authenticated
  using ((select public.is_admin()));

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
  if (select count(*) from public.admins) <= 1 then
    raise exception 'No puedes quitar al último miembro del equipo';
  end if;
  if old.user_id = uid or (jwt_email <> '' and lower(old.email) = jwt_email) then
    raise exception 'No puedes quitarte el acceso a ti mismo';
  end if;
  return old;
end;
$$;

drop trigger if exists admins_protect_delete on public.admins;
create trigger admins_protect_delete
before delete on public.admins
for each row execute function private.protect_admin_delete();

create or replace function public.list_team_members()
returns table (
  id uuid,
  email text,
  name text,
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
  if not public.is_admin() then
    raise exception 'Solo el equipo puede ver a los colaboradores';
  end if;

  return query
  select
    a.id,
    a.email,
    a.name,
    coalesce(a.user_id, u.id),
    a.created_at,
    u.last_sign_in_at,
    (u.id is not null) as accepted
  from public.admins a
  left join auth.users u
    on u.id = a.user_id
    or lower(u.email) = lower(a.email)
  order by a.created_at asc;
end;
$$;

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

  if public.is_admin() or public.is_authorized_team_email(jwt_email) then
    raise exception 'Los miembros del equipo no tienen perfil de artista';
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
