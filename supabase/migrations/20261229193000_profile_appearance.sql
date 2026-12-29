-- Appearance and availability for the artist ficha.
-- hair_color, bio and availability_date already exist. eye_color is new.
-- Existing RLS stays: artists update their own row, superadmin/editor can edit,
-- lectura can only read.

alter table public.artist_profiles
  add column if not exists eye_color text;

comment on column public.artist_profiles.eye_color is 'Color de ojos. Puede ser un valor de la lista o un texto libre si el artista elige Otro.';
comment on column public.artist_profiles.hair_color is 'Color de cabello. Puede ser un valor de la lista o un texto libre si el artista elige Otro.';
comment on column public.artist_profiles.availability_date is 'Fecha desde la cual el artista está disponible.';
comment on column public.artist_profiles.bio is 'Sobre mí. Texto libre del artista.';
