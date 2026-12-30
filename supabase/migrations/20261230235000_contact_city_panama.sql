-- Additive seed so the footer Panama city is editable in /admin/sitio.
-- Safe to apply live. Does not change the existing Cali city row.

insert into public.site_content (key, page, section, kind, value_es, value_en, image_url)
values (
  'contact.city_panama',
  'contacto',
  'footer',
  'text',
  'Panamá City, Panamá',
  'Panama City, Panama',
  null
)
on conflict (key) do nothing;
