-- Artist ficha feedback. Old columns stay in place. Unused career lists remain stored and hidden in the UI.

alter table public.artist_profiles
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists availability_notes text,
  add column if not exists singer_types text[] not null default '{}',
  add column if not exists music_genres text[] not null default '{}',
  add column if not exists technical_areas text[] not null default '{}',
  add column if not exists plays_instrument boolean not null default false,
  add column if not exists also_dances boolean not null default false,
  add column if not exists main_photo text;

update public.artist_profiles
set
  first_name = coalesce(nullif(first_name, ''), split_part(btrim(full_name), ' ', 1)),
  last_name = coalesce(
    nullif(last_name, ''),
    nullif(btrim(regexp_replace(btrim(full_name), '^\S+\s*', '')), '')
  )
where full_name is not null
  and btrim(full_name) <> '';

update public.artist_profiles
set gender = null
where gender is not null
  and gender not in ('femenino', 'masculino');

alter table public.artist_profiles
  drop constraint if exists artist_profiles_gender_check;

alter table public.artist_profiles
  add constraint artist_profiles_gender_check
    check (gender is null or gender in ('femenino', 'masculino'));

comment on column public.artist_profiles.first_name is 'Nombres. Migrado desde el primer token de full_name.';
comment on column public.artist_profiles.last_name is 'Apellidos. Migrado desde el resto de full_name.';
comment on column public.artist_profiles.ethnicity is 'Etnia / tono de piel.';
comment on column public.artist_profiles.availability_notes is 'Observaciones sobre la disponibilidad.';
comment on column public.artist_profiles.experience is 'Conservado. Ya no se edita en la ficha; el detalle vive en el CV.';
comment on column public.artist_profiles.education is 'Conservado. Ya no se edita en la ficha; el detalle vive en el CV.';
comment on column public.artist_profiles.awards is 'Conservado. Ya no se edita en la ficha; el detalle vive en el CV.';
