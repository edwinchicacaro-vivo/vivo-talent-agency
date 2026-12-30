# Vivo Talent Agency

Sitio de Vivo Talent Agency en Next.js (App Router). El diseño proviene del proyecto Lovable “Vivo Talent Constellation”.

## Rutas

- `/` — inicio: portada, trayectoria, talento, producciones y contacto
- `/postulate` — portal de artistas
- `/acceso` — entrada solo para artistas
- `/register`, `/login`, `/perfil` — registro, acceso y ficha de artista (Supabase)
- `/privacidad`, `/terminos` — política de datos y términos de uso
- `/equipo` — acceso del equipo
- `/equipo/crear-contrasena` — el colaborador elige su contraseña desde el correo de invitación
- `/recuperar-contrasena`, `/restablecer-contrasena` — recuperación de contraseña
- `/admin` — panel del equipo: artistas, contratos, ofertas y comunicados

## Desarrollo

```bash
npm install
npm run dev
```

Variables de entorno:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `RESEND_API_KEY` — clave de Resend para enviar ofertas y comunicados. Si falta, el panel publica la oferta y muestra un aviso; no se envían correos.
- `RESEND_FROM` — remitente verificado en Resend, por ejemplo `Vivo Talent Agency <noreply@vivoentretenimiento.co>`

Copia `.env.example` a `.env.local` para desarrollo. En Vercel configura las mismas variables en Production y Preview.

## Supabase

Las migraciones están en `supabase/migrations/`. Aplícalas en el proyecto después de revisarlas:

1. `20261228213000_admin_schema.sql`
2. `20261228213100_rls_and_storage.sql`
3. `20261228233000_admin_panel_feedback.sql`
4. `20261228234500_team_access.sql`
5. `20261229001000_team_self_signup.sql`
6. `20261229003000_team_roles_and_invites.sql`

Migraciones aditivas de esta entrega (se pueden aplicar en vivo):

- `20261230230000_legal_consent.sql`
- `20261230231000_fk_indexes.sql`
- `20261230235000_contact_city_panama.sql`

Pendientes al merge, porque restringen permisos o límites del almacenamiento actual:

- `20261230232000_storage_limits.sql`
- `20261230233000_permissions_hardening.sql`
- `20261230234000_offer_interests_select.sql`

Ajustes de Auth pendientes al merge: longitud mínima de contraseña 8 y protección de contraseñas filtradas (esta última requiere plan Pro de Supabase).

Después de aplicarlas:

- Confirma que existe el usuario de Auth `director@vivoentretenimiento.co` (ya está creado en el proyecto actual). La migración lo marca como administrador por correo.
- Un superadmin crea a los demás colaboradores desde la pestaña Equipo. Los roles son `superadmin`, `editor` y `lectura`.
- El bucket `artist-photos` y `artist-documents` siguen privados; la app usa URLs firmadas.
- Se crea el bucket público `offer-images` para las imágenes de ofertas.

### Recuperación de contraseña

En Authentication → URL Configuration añade:

- Site URL: `https://vivo-talent-agency.vercel.app`
- Redirect URLs:
  - `https://vivo-talent-agency.vercel.app/**`
  - `https://*-vivo-talent-agency.vercel.app/**`
  - `http://localhost:3000/**`

El correo integrado de Supabase tiene un límite bajo (unos 2 envíos por hora). Para producción conviene configurar SMTP propio.

## Scripts

- `npm run dev` — servidor local
- `npm run build` — build de producción
- `npm run start` — servir el build
- `npm run lint` — ESLint
