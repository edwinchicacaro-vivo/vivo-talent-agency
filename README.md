# Vivo Talent Agency

Sitio de Vivo Talent Agency en Next.js (App Router). El diseño proviene del proyecto Lovable “Vivo Talent Constellation”.

## Rutas

- `/` — inicio: portada, trayectoria, talento, producciones y contacto
- `/postulate` — portal de artistas
- `/acceso` — entrada para artistas nuevos, artistas con perfil y equipo
- `/register`, `/login`, `/perfil` — registro, acceso y ficha de artista (Supabase)
- `/admin` — panel del equipo (en construcción)

## Desarrollo

```bash
npm install
npm run dev
```

Variables de entorno (ya configuradas en Vercel):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Scripts

- `npm run dev` — servidor local
- `npm run build` — build de producción
- `npm run start` — servir el build
- `npm run lint` — ESLint
