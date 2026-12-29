-- Identity documents can have a front and a back. Extra documents can carry a short description.
-- Existing enum values stay. Old cedula rows remain readable as the front of the ID.

alter type public.document_type add value if not exists 'cedula_reverso';
alter type public.document_type add value if not exists 'visa';
alter type public.document_type add value if not exists 'certificado';
alter type public.document_type add value if not exists 'diploma';

alter table public.artist_documents
  add column if not exists description text;

comment on column public.artist_documents.description is 'Nombre o descripción opcional del documento.';
