"use client";

import Link from "next/link";
import { PostulateStrip } from "@/components/site/PostulateStrip";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useLang } from "@/i18n/lang";

export function ArtistPortal() {
  const { tr } = useLang();
  const tips = [
    {
      title: tr("Graba clips claros", "Record clear clips"),
      text: tr(
        "Buena luz, cámara estable, cuerpo completo y sin filtros ni ediciones que oculten tu trabajo. Sonido limpio si cantas o tocas.",
        "Good light, a steady camera, full body in frame and no filters or edits that hide your work. Clean sound if you sing or play.",
      ),
    },
    {
      title: tr("Súbelos a la nube", "Upload them online"),
      text: tr(
        "Publica tus videos en YouTube, Vimeo o Google Drive y revisa que cualquiera con el enlace pueda verlos.",
        "Post your videos on YouTube, Vimeo or Google Drive and check that anyone with the link can watch them.",
      ),
    },
    {
      title: tr("Pega los enlaces en tu ficha", "Paste the links in your profile"),
      text: tr(
        "En tu perfil encontrarás un espacio para tus videos, fotos, CV y documentos.",
        "In your profile you will find a space for your videos, photos, CV and documents.",
      ),
    },
    {
      title: tr("Un reel por especialidad", "One reel per specialty"),
      text: tr(
        "Empieza con tu mejor momento, de 1 a 3 minutos. Si dominas varias disciplinas, muestra cada una por separado.",
        "Open with your strongest moment, 1 to 3 minutes. If you master several disciplines, show each one separately.",
      ),
    },
  ];
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <main>
        <section className="pb-12 pt-24 lg:pb-14 lg:pt-28">
          <div className="fade-up mx-auto max-w-3xl px-5 text-center lg:px-10">
            <p className="eyebrow text-[0.78rem] font-medium !text-primary">{tr("Portal de artistas", "Artist portal")}</p>
            <h1 className="mt-3 font-display text-[2.15rem] leading-tight sm:text-4xl lg:text-[2.55rem]">
              {tr("Postúlate a nuestro", "Apply to join our")} <em className="italic">{tr("elenco internacional.", "international roster.")}</em>
            </h1>
          </div>
          <PostulateStrip />
          <div className="mx-auto mt-5 flex max-w-7xl flex-col gap-5 px-5 lg:flex-row lg:items-center lg:gap-10 lg:px-10">
            <p className="text-left text-base leading-relaxed text-muted-foreground lg:w-[65%]">
              {tr(
                "Crea tu cuenta y completa tu ficha de artista: datos, experiencia, fotos y videos. Nuestro equipo la revisa para contratos en cruceros, teatros, hoteles, festivales y parques temáticos.",
                "Create your account and complete your artist profile: details, experience, photos and videos. Our team reviews it for contracts on cruise lines, theatres, hotels, festivals and theme parks.",
              )}
            </p>
            <div className="lg:flex lg:w-[35%] lg:justify-end">
              <Button asChild variant="brand" size="xl" className="w-full focus-visible:bg-primary focus-visible:text-primary-foreground lg:w-auto">
                <Link href="/register">{tr("Crear perfil artístico", "Create artist profile")}</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="bg-stage px-5 py-20 lg:px-10 lg:py-28" aria-labelledby="guia">
          <div className="mx-auto max-w-6xl">
            <p className="eyebrow">{tr("Guía rápida de audición", "Quick audition guide")}</p>
            <h2 id="guia" className="mt-4 font-display text-3xl sm:text-5xl">
              {tr("Cómo preparar tu audición y perfil", "How to prepare your audition and profile")}
            </h2>
            <ol className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
              {tips.map((tip, i) => (
                <li key={tip.title} className="border-t border-border py-7">
                  <span className="font-display text-2xl italic text-primary">{i + 1}</span>
                  <h3 className="mt-3 font-display text-2xl">{tip.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{tip.text}</p>
                </li>
              ))}
            </ol>

            <div className="mt-6 border border-border p-6 sm:p-8">
              <p className="eyebrow">{tr("Coreografías de referencia", "Reference choreographies")}</p>
              {siteConfig.referenceVideos.length > 0 ? (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {siteConfig.referenceVideos.map((video) => (
                    <li key={video.url}>
                      <a href={video.url} target="_blank" rel="noopener noreferrer" className="text-sm underline decoration-primary underline-offset-4 hover:text-foreground">
                        {video.title}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {tr(
                    "Muy pronto publicaremos aquí videos con coreografías de referencia para que prepares tu audición.",
                    "We will soon publish reference choreography videos here to help you prepare your audition.",
                  )}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 lg:px-10 lg:py-28" aria-label={tr("Formulario de casting", "Casting form")}>
          <div className="mx-auto max-w-3xl border border-border bg-stage p-8 sm:p-12">
            <p className="eyebrow">{tr("Tu ficha de artista", "Your artist profile")}</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">
              {tr("Crea tu cuenta y completa tu perfil", "Create your account and complete your profile")}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              {tr(
                "El registro abre tu ficha de casting. Allí podrás guardar tus datos, subir fotos, pegar enlaces de video y adjuntar tu CV.",
                "Registration opens your casting profile. There you can save your details, upload photos, paste video links and attach your CV.",
              )}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="brand" size="xl">
                <Link href="/register">{tr("Postúlate como artista", "Join the roster")}</Link>
              </Button>
              <Button asChild variant="luxOutline" size="xl">
                <Link href="/login">{tr("Ya tengo cuenta", "I already have an account")}</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
