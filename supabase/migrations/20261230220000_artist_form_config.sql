-- Superadmin-editable artist profile form. Default config matches today's ficha.
-- Hidden fields keep their data. Custom answers live on artist_profiles.custom_fields.

alter table public.artist_profiles
  add column if not exists custom_fields jsonb not null default '{}'::jsonb;

comment on column public.artist_profiles.custom_fields is
  'Respuestas de campos personalizados del formulario. Las claves son ids de campo.';

create table if not exists public.artist_form_config (
  id text primary key,
  config jsonb not null default '{"version":1,"fields":[]}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

comment on table public.artist_form_config is
  'Configuración del formulario de artistas. Lectura autenticada; escritura solo superadmin.';

insert into public.artist_form_config (id, config)
values ('default', '{"version":1,"fields":[]}'::jsonb)
on conflict (id) do nothing;

alter table public.artist_form_config enable row level security;

revoke all on table public.artist_form_config from public, anon;
grant select on table public.artist_form_config to authenticated;
grant insert, update, delete on table public.artist_form_config to authenticated;
grant select, insert, update, delete on table public.artist_form_config to service_role;

drop policy if exists artist_form_config_select_authenticated on public.artist_form_config;
drop policy if exists artist_form_config_insert_superadmin on public.artist_form_config;
drop policy if exists artist_form_config_update_superadmin on public.artist_form_config;
drop policy if exists artist_form_config_delete_superadmin on public.artist_form_config;

create policy artist_form_config_select_authenticated
  on public.artist_form_config
  for select
  to authenticated
  using (true);

create policy artist_form_config_insert_superadmin
  on public.artist_form_config
  for insert
  to authenticated
  with check ((select public.is_superadmin()));

create policy artist_form_config_update_superadmin
  on public.artist_form_config
  for update
  to authenticated
  using ((select public.is_superadmin()))
  with check ((select public.is_superadmin()));

create policy artist_form_config_delete_superadmin
  on public.artist_form_config
  for delete
  to authenticated
  using ((select public.is_superadmin()));

create or replace function public.artist_form_config_guard()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  field jsonb;
  locked_ids text[] := array['first_name', 'last_name', 'email'];
  locked_id text;
  found boolean;
begin
  if new.config is null or jsonb_typeof(new.config) <> 'object' then
    raise exception 'La configuración del formulario no es válida.';
  end if;
  if jsonb_typeof(new.config -> 'fields') <> 'array' then
    raise exception 'La configuración del formulario debe incluir la lista de campos.';
  end if;

  foreach locked_id in array locked_ids loop
    found := false;
    for field in select value from jsonb_array_elements(new.config -> 'fields') loop
      if field ->> 'id' = locked_id then
        found := true;
        if coalesce((field ->> 'visible')::boolean, true) is not true then
          raise exception 'El campo % no se puede ocultar.', locked_id;
        end if;
        if coalesce((field ->> 'required')::boolean, true) is not true then
          raise exception 'El campo % debe seguir siendo obligatorio.', locked_id;
        end if;
      end if;
    end loop;
    -- Empty seed rows are allowed; the app merges defaults when fields are missing.
    if found is not true and jsonb_array_length(new.config -> 'fields') > 0 then
      raise exception 'Falta el campo obligatorio %.', locked_id;
    end if;
  end loop;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists artist_form_config_guard on public.artist_form_config;
create trigger artist_form_config_guard
  before insert or update on public.artist_form_config
  for each row
  execute function public.artist_form_config_guard();

revoke all on function public.artist_form_config_guard() from public, anon;
grant execute on function public.artist_form_config_guard() to authenticated, service_role;
