-- Additive: store Ley 1581 consent on the artist profile.
-- Safe to apply live. Existing rows stay valid with null consent until the artist accepts.

alter table public.artist_profiles
  add column if not exists terms_accepted_at timestamptz,
  add column if not exists privacy_accepted_at timestamptz,
  add column if not exists sensitive_data_accepted_at timestamptz,
  add column if not exists legal_policy_version text,
  add column if not exists guardian_authorized_at timestamptz;

comment on column public.artist_profiles.terms_accepted_at is
  'Fecha en que el artista aceptó los Términos de Uso.';
comment on column public.artist_profiles.privacy_accepted_at is
  'Fecha en que el artista autorizó el tratamiento de datos personales.';
comment on column public.artist_profiles.sensitive_data_accepted_at is
  'Fecha en que el artista autorizó el tratamiento de datos sensibles, de forma explícita y opcional respecto de su entrega.';
comment on column public.artist_profiles.legal_policy_version is
  'Versión de la política y de los términos aceptados.';
comment on column public.artist_profiles.guardian_authorized_at is
  'Fecha en que se registró la autorización del representante legal si el artista es menor de 18 años.';
