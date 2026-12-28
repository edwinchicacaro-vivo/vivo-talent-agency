# Vivo Talent Agency

Sitio de Vivo Talent Agency en Next.js (App Router). El diseño proviene del proyecto Lovable “Vivo Talent Constellation”.

## Rutas

- `/` — inicio: portada, trayectoria, talento, producciones y contacto
- `/postulate` — portal de artistas
- `/acceso` — entrada para artistas nuevos, artistas con perfil y equipo
- `/register`, `/login`, `/perfil` — registro, acceso y ficha de artista (Supabase)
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
- `SUPABASE_SERVICE_ROLE_KEY` — solo en el servidor. Hace falta para invitar colaboradores y quitar acceso. No la pongas en variables `NEXT_PUBLIC_`.

Copia `.env.example` a `.env.local` para desarrollo. En Vercel configura las mismas variables en Production y Preview.

## Supabase

Las migraciones están en `supabase/migrations/`. Aplícalas en el proyecto después de revisarlas:

1. `20261228213000_admin_schema.sql`
2. `20261228213100_rls_and_storage.sql`
3. `20261228233000_admin_panel_feedback.sql`
4. `20261228234500_team_access.sql`

Después de aplicarlas:

- Confirma que existe el usuario de Auth `director@vivoentretenimiento.co` (ya está creado en el proyecto actual). La migración lo marca como administrador por correo.
- Si creas otro administrador, inserta su correo en `public.admins`.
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
