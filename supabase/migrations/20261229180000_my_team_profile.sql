-- A signed-in team member can read only their own name, email, and role.
-- The full admins roster stays limited to superadmin.

create or replace function public.my_team_profile()
returns table (
  name text,
  email text,
  role text
)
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
    return;
  end if;

  select lower(u.email) into confirmed_email
    from auth.users u
   where u.id = uid
     and u.email_confirmed_at is not null;

  if confirmed_email is null or confirmed_email = '' then
    return;
  end if;

  return query
  select a.name, a.email, a.role
    from public.admins a
   where a.user_id = uid
      or lower(a.email) = confirmed_email
   order by case when a.user_id = uid then 0 else 1 end
   limit 1;
end;
$$;

revoke all on function public.my_team_profile() from public, anon;
grant execute on function public.my_team_profile() to authenticated, service_role;
