-- Deepen the artist ficha. Existing RLS already lets an artist update their own
-- row, lets superadmin/editor update any row, and lets lectura read only.

alter table public.artist_profiles
  add column if not exists document_type text,
  add column if not exists document_number text,
  add column if not exists phone text,
  add column if not exists whatsapp text,
  add column if not exists weight_kg numeric(6, 2),
  add column if not exists shirt_size text,
  add column if not exists pants_size text,
  add column if not exists shoe_size text,
  add column if not exists dance_styles text[] not null default '{}',
  add column if not exists singing_styles text[] not null default '{}',
  add column if not exists instruments text[] not null default '{}',
  add column if not exists circus_skills text[] not null default '{}',
  add column if not exists other_skills text[] not null default '{}',
  add column if not exists language_levels jsonb not null default '[]'::jsonb,
  add column if not exists experience jsonb not null default '[]'::jsonb,
  add column if not exists education jsonb not null default '[]'::jsonb,
  add column if not exists awards jsonb not null default '[]'::jsonb,
  add column if not exists instagram text,
  add column if not exists tiktok text,
  add column if not exists youtube text,
  add column if not exists facebook text,
  add column if not exists website text;

alter table public.artist_documents
  add column if not exists file_size bigint;

update public.artist_profiles
set
  phone = coalesce(nullif(phone, ''), phone_whatsapp),
  whatsapp = coalesce(nullif(whatsapp, ''), phone_whatsapp)
where phone_whatsapp is not null
  and btrim(phone_whatsapp) <> '';

update public.artist_profiles
set language_levels = coalesce((
  select jsonb_agg(jsonb_build_object('language', lang, 'level', ''))
  from unnest(languages) as lang
  where btrim(lang) <> ''
), '[]'::jsonb)
where languages is not null
  and cardinality(languages) > 0
  and language_levels = '[]'::jsonb;

alter table public.artist_profiles
  drop constraint if exists artist_profiles_gender_check,
  drop constraint if exists artist_profiles_document_type_check,
  drop constraint if exists artist_profiles_shirt_size_check;

alter table public.artist_profiles
  add constraint artist_profiles_gender_check
    check (gender is null or gender in ('femenino', 'masculino', 'no_binario', 'prefiero_no_decir')),
  add constraint artist_profiles_document_type_check
    check (document_type is null or document_type in ('cedula_ciudadania', 'cedula_extranjeria', 'pasaporte', 'otro')),
  add constraint artist_profiles_shirt_size_check
    check (shirt_size is null or shirt_size in ('XS', 'S', 'M', 'L', 'XL', 'XXL'));

comment on column public.artist_profiles.phone is 'Teléfono de contacto. Copiado desde phone_whatsapp cuando existía.';
comment on column public.artist_profiles.whatsapp is 'WhatsApp. Copiado desde phone_whatsapp cuando existía.';
comment on column public.artist_profiles.language_levels is 'Lista de {language, level}.';
comment on column public.artist_profiles.experience is 'Lista de {company, role, place, year}.';
comment on column public.artist_profiles.education is 'Lista de {institution, study, year}.';
comment on column public.artist_profiles.awards is 'Lista de {name, year}.';
