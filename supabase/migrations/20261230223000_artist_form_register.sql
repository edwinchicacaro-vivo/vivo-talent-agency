-- Registration is public, so visitors must be able to read the form config.
-- Writes stay superadmin-only.

grant select on table public.artist_form_config to anon;

drop policy if exists artist_form_config_select_authenticated on public.artist_form_config;
drop policy if exists artist_form_config_select_public on public.artist_form_config;

create policy artist_form_config_select_public
  on public.artist_form_config
  for select
  to anon, authenticated
  using (true);

create or replace function public.artist_form_config_guard()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  field jsonb;
  locked_ids text[] := array[
    'first_name',
    'last_name',
    'email',
    'register_email',
    'register_password',
    'register_first_name',
    'register_last_name'
  ];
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
    if found is not true and jsonb_array_length(new.config -> 'fields') > 0 then
      raise exception 'Falta el campo obligatorio %.', locked_id;
    end if;
  end loop;

  new.updated_at := now();
  return new;
end;
$$;
