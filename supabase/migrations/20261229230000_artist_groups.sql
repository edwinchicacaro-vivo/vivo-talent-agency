-- Optional dance pairs and groups. Registration stays independent.
-- Artists see only their own groups and invites. Editors and superadmins can manage links.
-- Lectura can read. Offers and contracts stay per artist.

create table if not exists public.artist_groups (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('pareja', 'grupo')),
  name text,
  created_by uuid references public.artist_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.artist_groups(id) on delete cascade,
  artist_id uuid references public.artist_profiles(id) on delete cascade,
  invited_email text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  constraint group_members_identity check (artist_id is not null or invited_email is not null)
);

create index if not exists group_members_group_id_idx on public.group_members (group_id);
create index if not exists group_members_artist_id_idx on public.group_members (artist_id);
create index if not exists group_members_invited_email_idx on public.group_members (lower(invited_email));

alter table public.artist_groups enable row level security;
alter table public.group_members enable row level security;

create or replace function public.current_artist_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.id
  from public.artist_profiles p
  where p.user_id = (select auth.uid())
  limit 1;
$$;

create or replace function public.current_artist_email()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select lower(p.email)
  from public.artist_profiles p
  where p.user_id = (select auth.uid())
  limit 1;
$$;

create or replace function public.artist_can_see_group(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.group_members m
    where m.group_id = p_group_id
      and m.status in ('pending', 'accepted')
      and (
        m.artist_id = public.current_artist_id()
        or (m.invited_email is not null and lower(m.invited_email) = public.current_artist_email())
      )
  );
$$;

drop policy if exists artist_groups_select on public.artist_groups;
create policy artist_groups_select on public.artist_groups
  for select to authenticated
  using ((select public.is_admin()) or public.artist_can_see_group(id));

drop policy if exists group_members_select on public.group_members;
create policy group_members_select on public.group_members
  for select to authenticated
  using ((select public.is_admin()) or public.artist_can_see_group(group_id));

revoke all on table public.artist_groups from anon, authenticated;
revoke all on table public.group_members from anon, authenticated;
grant select on table public.artist_groups to authenticated;
grant select on table public.group_members to authenticated;

create or replace function public.attach_group_invites()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is null or new.email = '' then
    return new;
  end if;
  update public.group_members
     set artist_id = new.id
   where artist_id is null
     and status = 'pending'
     and lower(invited_email) = lower(new.email);
  return new;
end;
$$;

drop trigger if exists artist_profiles_attach_group_invites on public.artist_profiles;
create trigger artist_profiles_attach_group_invites
after insert or update of email on public.artist_profiles
for each row execute function public.attach_group_invites();

create or replace function public.artist_display_label(p_artist_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    nullif(trim(concat_ws(' ', p.first_name, p.last_name)), ''),
    nullif(p.full_name, ''),
    nullif(p.artistic_name, ''),
    p.email,
    'Artista'
  )
  from public.artist_profiles p
  where p.id = p_artist_id;
$$;

create or replace function public.my_artist_groups()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_artist uuid := public.current_artist_id();
  v_email text := public.current_artist_email();
begin
  if v_artist is null then
    return jsonb_build_object('invites', '[]'::jsonb, 'membership', null);
  end if;

  return jsonb_build_object(
    'invites', coalesce((
      select jsonb_agg(jsonb_build_object(
        'member_id', m.id,
        'group_id', g.id,
        'type', g.type,
        'name', g.name,
        'from_name', public.artist_display_label(g.created_by),
        'from_artist_id', g.created_by
      ) order by m.created_at)
      from public.group_members m
      join public.artist_groups g on g.id = m.group_id
      where m.status = 'pending'
        and (m.artist_id = v_artist or lower(m.invited_email) = v_email)
        and m.role <> 'owner'
    ), '[]'::jsonb),
    'membership', (
      select jsonb_build_object(
        'group_id', g.id,
        'type', g.type,
        'name', g.name,
        'members', coalesce((
          select jsonb_agg(jsonb_build_object(
            'member_id', other.id,
            'artist_id', other.artist_id,
            'name', coalesce(public.artist_display_label(other.artist_id), other.invited_email),
            'email', coalesce(p.email, other.invited_email),
            'status', other.status
          ) order by other.created_at)
          from public.group_members other
          left join public.artist_profiles p on p.id = other.artist_id
          where other.group_id = g.id
            and other.status in ('pending', 'accepted')
        ), '[]'::jsonb)
      )
      from public.group_members mine
      join public.artist_groups g on g.id = mine.group_id
      where mine.artist_id = v_artist
        and mine.status = 'accepted'
      limit 1
    )
  );
end;
$$;

create or replace function public.request_artist_group(p_type text, p_emails text[], p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_artist uuid := public.current_artist_id();
  v_email text := public.current_artist_email();
  v_group uuid;
  v_clean text[];
  v_item text;
  v_partner uuid;
begin
  if v_artist is null then
    raise exception 'No se encontró tu perfil de artista.';
  end if;
  if p_type not in ('pareja', 'grupo') then
    raise exception 'Elige pareja o grupo.';
  end if;
  if exists (
    select 1 from public.group_members
    where artist_id = v_artist and status = 'accepted'
  ) then
    raise exception 'Ya perteneces a una pareja o grupo. Sal primero para crear otro vínculo.';
  end if;

  select coalesce(array_agg(distinct lower(trim(email))), '{}')
    into v_clean
  from unnest(coalesce(p_emails, '{}')) as email
  where trim(email) <> '' and lower(trim(email)) <> coalesce(v_email, '');

  if p_type = 'pareja' and coalesce(array_length(v_clean, 1), 0) <> 1 then
    raise exception 'Una pareja necesita el correo de la otra persona.';
  end if;
  if p_type = 'grupo' and coalesce(array_length(v_clean, 1), 0) < 1 then
    raise exception 'Un grupo necesita al menos un correo.';
  end if;

  insert into public.artist_groups (type, name, created_by)
  values (p_type, nullif(trim(p_name), ''), v_artist)
  returning id into v_group;

  insert into public.group_members (group_id, artist_id, invited_email, status, role)
  values (v_group, v_artist, v_email, 'accepted', 'owner');

  foreach v_item in array v_clean loop
    select id into v_partner
    from public.artist_profiles
    where lower(email) = v_item
    limit 1;

    insert into public.group_members (group_id, artist_id, invited_email, status, role)
    values (v_group, v_partner, v_item, 'pending', 'member');
  end loop;

  return public.my_artist_groups();
end;
$$;

create or replace function public.respond_group_invite(p_member_id uuid, p_accept boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_artist uuid := public.current_artist_id();
  v_email text := public.current_artist_email();
  v_member public.group_members;
begin
  if v_artist is null then
    raise exception 'No se encontró tu perfil de artista.';
  end if;

  select * into v_member
  from public.group_members
  where id = p_member_id
    and status = 'pending'
    and (artist_id = v_artist or lower(invited_email) = v_email);

  if not found then
    raise exception 'No hay una invitación pendiente para ti.';
  end if;

  if p_accept and exists (
    select 1 from public.group_members
    where artist_id = v_artist and status = 'accepted'
  ) then
    raise exception 'Ya perteneces a una pareja o grupo.';
  end if;

  update public.group_members
     set status = case when p_accept then 'accepted' else 'rejected' end,
         artist_id = v_artist
   where id = p_member_id;

  return public.my_artist_groups();
end;
$$;

create or replace function public.leave_artist_group(p_group_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_artist uuid := public.current_artist_id();
  v_left int;
begin
  if v_artist is null then
    raise exception 'No se encontró tu perfil de artista.';
  end if;

  delete from public.group_members
   where group_id = p_group_id
     and artist_id = v_artist
     and status = 'accepted';

  if not found then
    raise exception 'No perteneces a esa pareja o grupo.';
  end if;

  select count(*) into v_left
  from public.group_members
  where group_id = p_group_id and status = 'accepted';

  if v_left < 2 then
    delete from public.artist_groups where id = p_group_id;
  end if;

  return public.my_artist_groups();
end;
$$;

create or replace function public.admin_artist_group(p_artist_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if public.is_admin() is not true then
    raise exception 'Solo el equipo puede ver este vínculo.';
  end if;

  return (
    select jsonb_build_object(
      'group_id', g.id,
      'type', g.type,
      'name', g.name,
      'members', coalesce((
        select jsonb_agg(jsonb_build_object(
          'member_id', m.id,
          'artist_id', m.artist_id,
          'name', coalesce(public.artist_display_label(m.artist_id), m.invited_email),
          'email', coalesce(p.email, m.invited_email),
          'status', m.status
        ) order by m.created_at)
        from public.group_members m
        left join public.artist_profiles p on p.id = m.artist_id
        where m.group_id = g.id and m.status in ('pending', 'accepted')
      ), '[]'::jsonb)
    )
    from public.group_members mine
    join public.artist_groups g on g.id = mine.group_id
    where mine.artist_id = p_artist_id
      and mine.status = 'accepted'
    limit 1
  );
end;
$$;

create or replace function public.admin_link_artists(p_artist_ids uuid[], p_type text, p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group uuid;
  v_id uuid;
  v_first boolean := true;
begin
  if public.can_edit() is not true then
    raise exception 'Solo un editor o superadmin puede vincular artistas.';
  end if;
  if p_type not in ('pareja', 'grupo') then
    raise exception 'Elige pareja o grupo.';
  end if;
  if coalesce(array_length(p_artist_ids, 1), 0) < 2 then
    raise exception 'Selecciona al menos dos artistas.';
  end if;
  if p_type = 'pareja' and array_length(p_artist_ids, 1) <> 2 then
    raise exception 'Una pareja tiene exactamente dos artistas.';
  end if;

  foreach v_id in array p_artist_ids loop
    if exists (select 1 from public.group_members where artist_id = v_id and status = 'accepted') then
      raise exception 'Uno de los artistas ya pertenece a una pareja o grupo.';
    end if;
  end loop;

  insert into public.artist_groups (type, name, created_by)
  values (p_type, nullif(trim(p_name), ''), p_artist_ids[1])
  returning id into v_group;

  foreach v_id in array p_artist_ids loop
    insert into public.group_members (group_id, artist_id, status, role)
    values (v_group, v_id, 'accepted', case when v_first then 'owner' else 'member' end);
    v_first := false;
  end loop;

  return public.admin_artist_group(p_artist_ids[1]);
end;
$$;

create or replace function public.admin_rename_group(p_group_id uuid, p_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.can_edit() is not true then
    raise exception 'Solo un editor o superadmin puede cambiar el nombre.';
  end if;
  update public.artist_groups
     set name = nullif(trim(p_name), '')
   where id = p_group_id;
end;
$$;

create or replace function public.admin_unlink_member(p_member_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group uuid;
  v_left int;
begin
  if public.can_edit() is not true then
    raise exception 'Solo un editor o superadmin puede desvincular.';
  end if;

  delete from public.group_members
   where id = p_member_id
  returning group_id into v_group;

  if v_group is null then
    raise exception 'Miembro no encontrado.';
  end if;

  select count(*) into v_left
  from public.group_members
  where group_id = v_group and status = 'accepted';

  if v_left < 2 then
    delete from public.artist_groups where id = v_group;
  end if;
end;
$$;

revoke all on function public.current_artist_id() from public, anon;
revoke all on function public.current_artist_email() from public, anon;
revoke all on function public.artist_can_see_group(uuid) from public, anon;
revoke all on function public.attach_group_invites() from public, anon;
revoke all on function public.artist_display_label(uuid) from public, anon;
revoke all on function public.my_artist_groups() from public, anon;
revoke all on function public.request_artist_group(text, text[], text) from public, anon;
revoke all on function public.respond_group_invite(uuid, boolean) from public, anon;
revoke all on function public.leave_artist_group(uuid) from public, anon;
revoke all on function public.admin_artist_group(uuid) from public, anon;
revoke all on function public.admin_link_artists(uuid[], text, text) from public, anon;
revoke all on function public.admin_rename_group(uuid, text) from public, anon;
revoke all on function public.admin_unlink_member(uuid) from public, anon;

grant execute on function public.current_artist_id() to authenticated;
grant execute on function public.current_artist_email() to authenticated;
grant execute on function public.artist_can_see_group(uuid) to authenticated;
grant execute on function public.my_artist_groups() to authenticated;
grant execute on function public.request_artist_group(text, text[], text) to authenticated;
grant execute on function public.respond_group_invite(uuid, boolean) to authenticated;
grant execute on function public.leave_artist_group(uuid) to authenticated;
grant execute on function public.admin_artist_group(uuid) to authenticated;
grant execute on function public.admin_link_artists(uuid[], text, text) to authenticated;
grant execute on function public.admin_rename_group(uuid, text) to authenticated;
grant execute on function public.admin_unlink_member(uuid) to authenticated;
