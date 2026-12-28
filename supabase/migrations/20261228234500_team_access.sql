-- Team access: optional display name, admin-only member list, and no artist profile for admins.

alter table public.admins add column if not exists name text;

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

  if public.is_admin() then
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
