-- Admin panel schema: team access, artist workflow, notes, contracts, offers.
-- Idempotent where possible. Apply after review; do not assume this has run.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to postgres, service_role, authenticated;

-- ---------------------------------------------------------------------------
-- Status values used by the admin workflow
-- ---------------------------------------------------------------------------
alter type public.artist_status add value if not exists 'en_proceso_contrato';
alter type public.artist_status add value if not exists 'en_contrato';
alter type public.artist_status add value if not exists 'inactivo';

-- ---------------------------------------------------------------------------
-- Point artist_profiles.user_id at Supabase Auth (the app already stores auth ids)
-- ---------------------------------------------------------------------------
alter table public.artist_profiles drop constraint if exists artist_profiles_user_id_fkey;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'artist_profiles_user_id_fkey'
      and conrelid = 'public.artist_profiles'::regclass
  ) then
    alter table public.artist_profiles
      add constraint artist_profiles_user_id_fkey
      foreign key (user_id) references auth.users (id) on delete cascade;
  end if;
end $$;

alter table public.artist_profiles
  add column if not exists email text;

create index if not exists artist_profiles_email_idx on public.artist_profiles (email);
create index if not exists artist_profiles_status_idx on public.artist_profiles (status);
create index if not exists artist_profiles_category_idx on public.artist_profiles (main_category);
create index if not exists artist_profiles_city_idx on public.artist_profiles (address_city);
create index if not exists artist_profiles_country_idx on public.artist_profiles (address_country);
create index if not exists artist_profiles_user_id_idx on public.artist_profiles (user_id);

-- Keep a copy of the auth email so the admin directory can search by email.
create or replace function private.sync_artist_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.user_id is not null then
    select u.email into new.email
    from auth.users u
    where u.id = new.user_id;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists artist_profiles_sync_email on public.artist_profiles;
create trigger artist_profiles_sync_email
before insert or update of user_id, email on public.artist_profiles
for each row execute function private.sync_artist_email();

-- Artists cannot change workflow status or ownership.
create or replace function private.protect_artist_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.is_admin() then
    return new;
  end if;
  if new.user_id is distinct from old.user_id then
    raise exception 'No puedes cambiar el propietario del perfil';
  end if;
  if new.status is distinct from old.status then
    raise exception 'No puedes cambiar el estado del perfil';
  end if;
  new.internal_notes := old.internal_notes;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Team members
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  email text not null,
  created_at timestamptz not null default now(),
  constraint admins_email_unique unique (email)
);

create unique index if not exists admins_email_lower_idx on public.admins (lower(email));

insert into public.admins (email, user_id)
select 'director@vivoentretenimiento.co', u.id
from auth.users u
where lower(u.email) = 'director@vivoentretenimiento.co'
on conflict (email) do update
  set user_id = coalesce(public.admins.user_id, excluded.user_id);

insert into public.admins (email)
values ('director@vivoentretenimiento.co')
on conflict (email) do nothing;

create or replace function public.is_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  jwt_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
begin
  if uid is null then
    return false;
  end if;
  return exists (
    select 1
    from public.admins a
    where a.user_id = uid
       or (jwt_email <> '' and lower(a.email) = jwt_email)
  );
end;
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

create or replace function public.claim_admin()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  jwt_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
begin
  if uid is null or jwt_email = '' then
    return false;
  end if;
  update public.admins
     set user_id = uid
   where lower(email) = jwt_email
     and (user_id is null or user_id = uid);
  return public.is_admin();
end;
$$;

revoke all on function public.claim_admin() from public, anon;
grant execute on function public.claim_admin() to authenticated, service_role;

drop trigger if exists artist_profiles_protect_columns on public.artist_profiles;
create trigger artist_profiles_protect_columns
before update on public.artist_profiles
for each row execute function private.protect_artist_profile_columns();

-- ---------------------------------------------------------------------------
-- Internal notes (never visible to artists)
-- ---------------------------------------------------------------------------
create table if not exists public.admin_notes (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists admin_notes_artist_id_idx on public.admin_notes (artist_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Contracts
-- ---------------------------------------------------------------------------
create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  contract_type text not null,
  start_date date,
  end_date date,
  place text,
  notes text,
  alert_days integer not null default 30,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contracts_alert_days_positive check (alert_days >= 0)
);

create index if not exists contracts_artist_id_idx on public.contracts (artist_id);
create index if not exists contracts_end_date_idx on public.contracts (end_date);

-- ---------------------------------------------------------------------------
-- Offers / announcements and interest marks
-- ---------------------------------------------------------------------------
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  event_date date,
  place text,
  deadline date,
  image_url text,
  category_filter text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists offers_created_at_idx on public.offers (created_at desc);

create table if not exists public.offer_interests (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers (id) on delete cascade,
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint offer_interests_unique unique (offer_id, artist_id)
);

create index if not exists offer_interests_offer_id_idx on public.offer_interests (offer_id);
create index if not exists offer_interests_artist_id_idx on public.offer_interests (artist_id);

-- ---------------------------------------------------------------------------
-- Grants (required when tables are not auto-exposed to the Data API)
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on public.admins to authenticated, service_role;
grant select, insert, update, delete on public.admin_notes to authenticated, service_role;
grant select, insert, update, delete on public.contracts to authenticated, service_role;
grant select, insert, update, delete on public.offers to authenticated, service_role;
grant select, insert, update, delete on public.offer_interests to authenticated, service_role;
grant select, insert, update, delete on public.artist_profiles to authenticated, service_role;
grant select, insert, update, delete on public.artist_documents to authenticated, service_role;

revoke all on public.admins from anon;
revoke all on public.admin_notes from anon;
revoke all on public.contracts from anon;
revoke all on public.offers from anon;
revoke all on public.offer_interests from anon;
revoke all on public.artist_documents from anon;

-- Legacy custom users table is unused by the app; lock it down.
alter table public.users enable row level security;
revoke all on public.users from anon, authenticated;
