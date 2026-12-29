-- Work-area theme preference. Public pages ignore this value.
-- Artists can update their own profile. Team members save the preference through a function,
-- because only a superadmin can update the admins table directly.

alter table public.artist_profiles
  add column if not exists theme_preference text not null default 'dark';

alter table public.admins
  add column if not exists theme_preference text not null default 'dark';

alter table public.artist_profiles
  drop constraint if exists artist_profiles_theme_preference_check;

alter table public.artist_profiles
  add constraint artist_profiles_theme_preference_check
  check (theme_preference in ('light', 'dark'));

alter table public.admins
  drop constraint if exists admins_theme_preference_check;

alter table public.admins
  add constraint admins_theme_preference_check
  check (theme_preference in ('light', 'dark'));

create or replace function public.my_work_theme()
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := (select auth.uid());
  found text;
begin
  if uid is null then
    return 'dark';
  end if;

  select a.theme_preference into found
  from public.admins a
  where a.user_id = uid
  limit 1;

  if found is not null then
    return found;
  end if;

  select p.theme_preference into found
  from public.artist_profiles p
  where p.user_id = uid
  limit 1;

  return coalesce(found, 'dark');
end;
$$;

create or replace function public.set_my_work_theme(p_theme text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'Debes iniciar sesión para guardar el tema.';
  end if;
  if p_theme not in ('light', 'dark') then
    raise exception 'Tema no válido.';
  end if;

  update public.admins
     set theme_preference = p_theme
   where user_id = uid;

  update public.artist_profiles
     set theme_preference = p_theme
   where user_id = uid;

  return p_theme;
end;
$$;

revoke all on function public.my_work_theme() from public, anon;
revoke all on function public.set_my_work_theme(text) from public, anon;
grant execute on function public.my_work_theme() to authenticated;
grant execute on function public.set_my_work_theme(text) to authenticated;
