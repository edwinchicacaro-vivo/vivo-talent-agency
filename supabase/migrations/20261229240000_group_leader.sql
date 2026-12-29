-- The creator is the group leader and main contact.
-- Leadership can be transferred. If the leader leaves, the oldest remaining accepted member becomes leader.

alter table public.group_members
  add column if not exists is_leader boolean not null default false;

update public.group_members
   set is_leader = true
 where role = 'owner'
   and status = 'accepted';

create unique index if not exists group_members_one_leader_idx
  on public.group_members (group_id)
  where is_leader and status = 'accepted';

create or replace function public.ensure_group_leader(p_group_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next uuid;
begin
  if exists (
    select 1 from public.group_members
    where group_id = p_group_id and status = 'accepted' and is_leader
  ) then
    return;
  end if;

  select id into v_next
  from public.group_members
  where group_id = p_group_id and status = 'accepted'
  order by created_at asc, id asc
  limit 1;

  if v_next is not null then
    update public.group_members set is_leader = true where id = v_next;
  end if;
end;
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
            'status', other.status,
            'is_leader', other.is_leader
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
          'status', m.status,
          'is_leader', m.is_leader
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

  insert into public.group_members (group_id, artist_id, invited_email, status, role, is_leader)
  values (v_group, v_artist, v_email, 'accepted', 'owner', true);

  foreach v_item in array v_clean loop
    select id into v_partner
    from public.artist_profiles
    where lower(email) = v_item
    limit 1;

    insert into public.group_members (group_id, artist_id, invited_email, status, role, is_leader)
    values (v_group, v_partner, v_item, 'pending', 'member', false);
  end loop;

  return public.my_artist_groups();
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
    insert into public.group_members (group_id, artist_id, status, role, is_leader)
    values (v_group, v_id, 'accepted', case when v_first then 'owner' else 'member' end, v_first);
    v_first := false;
  end loop;

  return public.admin_artist_group(p_artist_ids[1]);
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
  else
    perform public.ensure_group_leader(p_group_id);
  end if;

  return public.my_artist_groups();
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
  else
    perform public.ensure_group_leader(v_group);
  end if;
end;
$$;

create or replace function public.transfer_group_leadership(p_member_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_artist uuid := public.current_artist_id();
  v_target public.group_members;
  v_is_leader boolean := false;
begin
  select * into v_target
  from public.group_members
  where id = p_member_id
    and status = 'accepted'
    and artist_id is not null;

  if not found then
    raise exception 'Ese integrante no puede ser líder.';
  end if;

  if public.can_edit() is true then
    v_is_leader := true;
  elsif v_artist is not null and exists (
    select 1 from public.group_members
    where group_id = v_target.group_id
      and artist_id = v_artist
      and status = 'accepted'
      and is_leader
  ) then
    v_is_leader := true;
  end if;

  if not v_is_leader then
    raise exception 'Solo el líder, un editor o un superadmin puede cambiar el contacto principal.';
  end if;

  update public.group_members
     set is_leader = false
   where group_id = v_target.group_id
     and is_leader;

  update public.group_members
     set is_leader = true
   where id = p_member_id;

  if public.can_edit() is true then
    return public.admin_artist_group(v_target.artist_id);
  end if;
  return public.my_artist_groups();
end;
$$;

revoke all on function public.ensure_group_leader(uuid) from public, anon;
revoke all on function public.transfer_group_leadership(uuid) from public, anon;
grant execute on function public.transfer_group_leadership(uuid) to authenticated;
