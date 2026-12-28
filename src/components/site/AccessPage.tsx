"use client";

import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/lang";

export function AccessPage() {
  const { tr } = useLang();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <main className="mx-auto max-w-7xl px-5 pb-20 pt-40 lg:px-10">
        <p className="eyebrow">Vivo Talent Agency</p>
        <h1 className="mt-5 font-display text-5xl sm:text-7xl">{tr("Tu espacio en Vivo", "Your space at Vivo")}</h1>
        <p className="mt-6 max-w-xl text-muted-foreground">{tr("Elige la entrada que corresponde a ti.", "Choose the right entry for you.")}</p>
        <div className="mt-14 grid min-w-0 gap-6 [&>article]:min-w-0 [&_a]:h-auto [&_a]:min-h-9 [&_a]:whitespace-normal [&_a]:py-2 lg:grid-cols-3">
          <article className="flex flex-col border border-border bg-stage p-8">
            <p className="eyebrow">01</p>
            <h2 className="mt-5 font-display text-3xl">{tr("Soy artista nuevo", "I am a new artist")}</h2>
            <p className="mt-5 flex-1 text-sm leading-relaxed text-muted-foreground">{tr("Empieza con tu ficha de casting: datos, experiencia, fotos y videos para que nuestro equipo conozca tu talento.", "Start with your casting application: details, experience, photos and videos so our team can discover your talent.")}</p>
            <Button asChild variant="lux" className="mt-8 w-full"><Link href="/register">{tr("Completar mi postulación", "Complete my application")}</Link></Button>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{tr("Crea tu cuenta y completa tu perfil de artista.", "Create your account and complete your artist profile.")}</p>
          </article>
          <article className="flex flex-col border border-border p-8">
            <p className="eyebrow">02</p>
            <h2 className="mt-5 font-display text-3xl">{tr("Ya tengo perfil", "I already have a profile")}</h2>
            <p className="mt-5 flex-1 text-sm leading-relaxed text-muted-foreground">{tr("Tu entrada para consultar y actualizar tu propia ficha de artista.", "Your entry to view and update your own artist profile.")}</p>
            <Button asChild variant="luxOutline" className="mt-8 w-full"><Link href="/login">{tr("Iniciar sesión como artista", "Artist sign in")}</Link></Button>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{tr("Entra con el correo y la contraseña de tu cuenta.", "Sign in with your account email and password.")}</p>
            <Link href="/recuperar-contrasena" className="mt-3 text-xs text-gold hover:underline">{tr("¿Olvidaste tu contraseña?", "Forgot your password?")}</Link>
          </article>
          <article className="flex flex-col border border-border p-8">
            <p className="eyebrow">03</p>
            <h2 className="mt-5 font-display text-3xl">{tr("Equipo interno", "Internal team")}</h2>
            <p className="mt-5 flex-1 text-sm leading-relaxed text-muted-foreground">{tr("Acceso reservado al equipo autorizado para gestionar perfiles y preparar selecciones de artistas para clientes.", "Access reserved for the authorized team to manage profiles and prepare artist selections for clients.")}</p>
            <Button asChild variant="luxOutline" className="mt-8 w-full"><Link href="/login?next=/admin">{tr("Iniciar sesión como equipo", "Team sign in")}</Link></Button>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{tr("Entra con la cuenta autorizada del equipo.", "Sign in with an authorized team account.")}</p>
            <Link href="/recuperar-contrasena" className="mt-3 text-xs text-gold hover:underline">{tr("¿Olvidaste tu contraseña?", "Forgot your password?")}</Link>
            <Link href="/crear-cuenta-equipo" className="mt-2 text-xs text-gold hover:underline">{tr("Crear mi cuenta de equipo", "Create my team account")}</Link>
          </article>
        </div>
      </main>
    </div>
  );
}
