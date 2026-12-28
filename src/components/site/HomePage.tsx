"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CoverPhotos } from "@/components/site/CoverPhotos";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { TalentCard } from "@/components/site/TalentCard";
import { TalentRequest } from "@/components/site/TalentRequest";
import { CATEGORIES } from "@/config/options";
import { siteConfig } from "@/config/site";
import { useLang } from "@/i18n/lang";

export function HomePage() {
  const [coverIndex, setCoverIndex] = useState(0);
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="home" coverIndex={coverIndex} />
      <main>
        <Hero onActiveChange={setCoverIndex} />
        <TrackRecord />
        <Talent />
        <Productions />
      </main>
      <SiteFooter />
    </div>
  );
}

function Line() {
  return <span aria-hidden="true" className="inline-block h-px w-6 bg-current transition-all duration-500 group-hover:w-10" />;
}

function Ornament() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3">
      <span className="h-px w-12 bg-gold/70" />
      <span className="size-1.5 rotate-45 bg-gold/70" />
      <span className="h-px w-12 bg-gold/70" />
    </div>
  );
}

function Hero({ onActiveChange }: { onActiveChange: (index: number) => void }) {
  const { tr } = useLang();
  return (
    <section className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-stage">
      <CoverPhotos onActiveChange={onActiveChange} />
      <div className="absolute inset-0 bg-linear-to-r from-stage via-stage/45 to-transparent" aria-hidden="true" />
      <div className="absolute inset-0 bg-linear-to-t from-stage/90 via-transparent to-stage/25" aria-hidden="true" />

      <div className="home-hero-copy relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:pb-24 lg:px-8 lg:pb-20 lg:pt-28 xl:px-10 xl:pb-24 2xl:pb-28 2xl:pt-32">
        <div className="fade-up max-w-2xl lg:max-w-[62%] xl:max-w-[56%] 2xl:max-w-[52%]">
          <h1 className="mt-8 font-display text-5xl sm:mt-10 sm:text-6xl lg:mt-6 lg:text-[3.35rem] xl:text-6xl 2xl:mt-10 2xl:text-7xl">
            {tr("Talento para los grandes", "Talent for the world's")}{" "}
            <em className="italic">{tr("escenarios del mundo.", "greatest stages.")}</em>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground/85 sm:mt-7 sm:text-lg lg:mt-5 lg:text-base xl:text-lg 2xl:mt-7">
            {tr(
              `Más de ${siteConfig.yearsOfExperience} años conectando artistas y técnicos con cruceros, teatros, hoteles, festivales y parques temáticos internacionales.`,
              `Over ${siteConfig.yearsOfExperience} years connecting artists and technicians with international cruise lines, theatres, hotels, festivals and theme parks.`,
            )}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-10 sm:flex sm:flex-wrap sm:gap-4 lg:mt-7 lg:flex-nowrap 2xl:mt-10">
            <Button asChild variant="brand" size="xl" className="group min-w-0 w-full px-2 text-[0.55rem] tracking-[0.08em] sm:w-auto sm:px-8 sm:text-[0.7rem] sm:tracking-[0.24em] [&>span]:hidden sm:[&>span]:inline-block">
              <Link href="/postulate">
                {tr("Postúlate como artista", "Join the roster")}
                <Line />
              </Link>
            </Button>
            <TalentRequest cover />
          </div>
        </div>
      </div>
    </section>
  );
}

function TrackRecord() {
  const { tr } = useLang();
  const aboutParagraphs = [
    {
      es: "Somos una de las agencias de talento líderes del entretenimiento en Cali, Colombia. Creemos que las artes escénicas transforman espacios, emocionan a las audiencias y crean una conexión emocional profunda entre el artista y el público. Nuestra vocación es llevar el talento, la energía, el color y la profundidad artística de Colombia, Latinoamérica y el mundo a producciones de alto nivel internacional.",
      en: "We are one of the leading talent agencies in entertainment in Cali, Colombia. We believe the performing arts transform spaces, move audiences and create a deep emotional connection between the artist and the public. Our calling is to bring the talent, energy, colour and artistic depth of Colombia, Latin America and the world to high-level international productions.",
    },
    {
      es: `Este liderazgo es fruto de más de ${siteConfig.yearsOfExperience} años de trayectoria artística. En estas dos décadas hemos formado a miles de artistas, hemos llevado nuestros espectáculos de gira por el mundo y hemos sido campeones en diversas competencias de danza, gracias a un gran equipo humano en las áreas artística, técnica, de vestuario y administrativa. Ese recorrido nos dejó nuestra mayor fortaleza: sabemos descubrir, preparar e impulsar el talento, y conocemos de primera mano lo que exige un escenario internacional.`,
      en: `This leadership is the fruit of over ${siteConfig.yearsOfExperience} years of artistic experience. Over these two decades we have trained thousands of artists, taken our shows on tour around the world and won championships in various dance competitions, thanks to a great human team across the artistic, technical, costume and administrative areas. That journey left us our greatest strength: we know how to discover, prepare and elevate talent, and we understand first-hand what an international stage demands.`,
    },
  ];
  const values = [
    {
      title: tr("Talento, disciplina y excelencia", "Talent, discipline and excellence"),
      text: tr(
        "son nuestros pilares, porque el brillo en el escenario nace del trabajo serio detrás del telón, y así preparamos talento capaz de conquistar cualquier escenario del mundo.",
        "are our pillars, because the brilliance on stage is born from serious work behind the curtain, and that is how we prepare talent able to conquer any stage in the world.",
      ),
    },
    {
      title: tr("Innovación con alma", "Innovation with soul"),
      text: tr(
        "propuestas vibrantes, llenas de color, movimiento y frescura, que tocan corazones y elevan el estándar del entretenimiento internacional.",
        "vibrant proposals full of colour, movement and freshness, that touch hearts and raise the standard of international entertainment.",
      ),
    },
    {
      title: tr("Cercanía real", "Genuine closeness"),
      text: tr(
        "rigor profesional con calidez humana, en relaciones honestas y confiables con cada cliente y cada artista.",
        "professional rigour with human warmth, in honest and trustworthy relationships with every client and every artist.",
      ),
    },
  ];
  return (
    <section id="trayectoria" className="home-about section-divider section-editorial section-about py-16 lg:py-14 xl:py-16 2xl:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 xl:px-10">
        <div className="reveal">
          <h2 className="font-display text-5xl leading-[1.02] text-primary sm:text-6xl lg:text-5xl xl:text-6xl 2xl:text-7xl">
            {tr("Quiénes somos", "About us")}
          </h2>
        </div>

        <div className="mt-8 grid gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-10 xl:gap-12 2xl:mt-10 2xl:gap-16">
          <div className="reveal lg:col-span-6 lg:col-start-1">
            <div className="max-w-2xl space-y-6 text-base leading-relaxed text-muted-foreground sm:text-lg lg:space-y-5 lg:text-base xl:text-lg 2xl:space-y-6">
              {aboutParagraphs.map((paragraph) => (
                <p key={paragraph.es}>{tr(paragraph.es, paragraph.en)}</p>
              ))}
            </div>
          </div>

          <div className="reveal lg:col-span-5 lg:col-start-8">
            <p className="eyebrow">{tr("Lo que nos define", "What defines us")}</p>
            <ul className="mt-8 border-t border-border lg:mt-6 2xl:mt-8">
              {values.map((value, index) => (
                <li key={value.title} className="border-b border-border py-7 first:pt-0 last:pb-0 lg:py-5 2xl:py-7">
                  <div className="flex items-start gap-5">
                    <span className="pt-1 font-display text-2xl italic text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="text-base leading-relaxed text-muted-foreground">
                      <strong className="font-medium text-foreground">{value.title}:</strong> {value.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Talent() {
  const { tr } = useLang();
  const categories = CATEGORIES.filter((cat) =>
    ["dancers", "musicians", "acrobats", "technicians"].includes(cat.value),
  ).map((cat) => ({
    ...cat,
    ...(cat.value === "musicians" ? { es: "Músicos y Cantantes", en: "Musicians & Singers" } : {}),
    ...(cat.value === "acrobats" ? { es: "Acróbatas", en: "Acrobats" } : {}),
    ...(cat.value === "technicians"
      ? {
          es: "Técnicos de Sonido y Luces",
          en: "Sound & Lighting Technicians",
          cardTitle: { es: "Técnicos", en: "Technicians" },
        }
      : {}),
  }));
  return (
    <section id="talento" className="home-talent section-divider section-editorial bg-stage pt-16 pb-24 lg:pt-14 lg:pb-16 xl:pt-16 xl:pb-20 2xl:pt-24 2xl:pb-36">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 xl:px-10">
        <div className="reveal flex flex-col items-center text-center">
          <p className="eyebrow-stage">{tr("Nuestro talento", "Our talent")}</p>
          <h2 className="mt-5 max-w-3xl font-display text-4xl sm:text-5xl lg:mt-4 lg:text-5xl xl:text-[3.35rem] 2xl:mt-5 2xl:text-6xl">
            {tr("Artistas y técnicos para cada", "Performers and technicians for every")}{" "}
            <em className="italic">{tr("escenario", "stage")}</em>
          </h2>
          <div className="mt-7 lg:mt-5 2xl:mt-7">
            <Ornament />
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 items-stretch gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-10 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8 xl:gap-x-5 2xl:mt-16 2xl:gap-x-6">
          {categories.map((cat, index) => (
            <TalentCard
              key={cat.value}
              category={cat}
              index={index}
              detailImage={siteConfig.images.talentDetails[cat.value]}
            />
          ))}
        </div>
        <div data-testid="talent-section-request" className="mt-10 flex flex-col items-center gap-6 sm:mt-12 lg:mt-10 lg:flex-row lg:items-center lg:justify-between lg:gap-10 2xl:mt-14">
          <p className="max-w-2xl text-center text-base leading-relaxed text-muted-foreground lg:max-w-[60%] lg:text-left">
            {tr(
              "Seleccionamos, preparamos y representamos a cada artista según los estándares y las necesidades de nuestros clientes y aliados, y cuidamos cada detalle hasta su llegada al escenario. Así, nuestros clientes encuentran artistas confiables, y nuestros artistas, una agencia que los representa con respeto, transparencia y visión internacional.",
              "We select, prepare and represent every artist to the standards and needs of our clients and partners, and we care for every detail until they reach the stage. That way our clients find reliable artists, and our artists find an agency that represents them with respect, transparency and international vision.",
            )}
          </p>
          <div className="shrink-0">
            <TalentRequest outline />
          </div>
        </div>
      </div>
    </section>
  );
}

function Productions() {
  const { tr } = useLang();
  const services = [
    {
      title: tr("Concepto y dirección artística", "Concept and artistic direction"),
      text: tr("diseñamos la idea del espectáculo y la guiamos de principio a fin.", "we design the show's concept and guide it from start to finish."),
    },
    {
      title: tr("Coreografía y música", "Choreography and music"),
      text: tr("creamos coreografías y partituras originales para cada producción.", "we create original choreography and musical scores for every production."),
    },
    {
      title: tr("Diseño y fabricación de vestuario", "Costume design and creation"),
      text: tr("vestuarios extravagantes y llenos de brillo, hechos a la medida de cada show.", "extravagant, dazzling costumes, tailor-made for each show."),
    },
    {
      title: tr("Diseño de luces", "Lighting design"),
      text: tr("iluminación que transforma el escenario y potencia cada momento.", "lighting that transforms the stage and enhances every moment."),
    },
    {
      title: tr("Elencos completos", "Complete casts"),
      text: tr("bailarines, cantantes, músicos, actores y acróbatas, en el formato que su evento requiera.", "dancers, singers, musicians, actors and acrobats, in the format your event requires."),
    },
  ];
  return (
    <section id="producciones" data-testid="production-section" className="home-productions section-about section-divider section-editorial py-16 lg:py-14 xl:py-16 2xl:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 xl:px-10">
        <div className="reveal max-w-4xl">
            <p className="eyebrow text-[0.85rem]">{tr("CREACIÓN Y PRODUCCIÓN", "CREATION AND PRODUCTION")}</p>
            <h2 className="mt-5 font-display text-5xl sm:text-6xl lg:mt-4 lg:text-5xl xl:text-6xl 2xl:mt-5 2xl:text-7xl">
              {tr("Espectáculos creados", "Shows created")}{" "}
              <em className="italic text-primary">{tr("a su medida", "just for you")}</em>
            </h2>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground sm:text-xl lg:mt-4 lg:text-base xl:text-lg 2xl:mt-5 2xl:text-xl">
              {tr(
                "Desde un solo artista hasta producciones completas de gran formato, creamos experiencias únicas e inolvidables para públicos exigentes de todo el mundo.",
                "From a single artist to complete large-scale productions, we create unique, unforgettable experiences for discerning audiences around the world.",
              )}
            </p>
        </div>

        <div className="mt-10 grid items-start gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-10 xl:gap-12 2xl:mt-12 2xl:gap-14">
          <div className="min-w-0 lg:col-span-6">
            <figure className="reveal overflow-hidden bg-stage">
              <Image
                src={siteConfig.images.production}
                width={1920}
                height={1280}
                alt={tr("Artistas en escena con alas luminosas y luces teatrales", "Performers on stage with luminous wings and theatrical lighting")}
                className="h-auto w-full"
                sizes="(min-width: 1024px) 100vw, 200vw"
                quality={85}
              />
            </figure>
            <p className="reveal mt-7 text-base leading-relaxed text-muted-foreground sm:text-lg lg:mt-5 lg:text-base xl:text-lg 2xl:mt-7">
              {tr(
                "El talento de nuestros artistas, el brillo de nuestros vestuarios, las luces y la magia que toma vida en cada escenario nos permiten crear espectáculos que permanecen en la memoria del público. Gracias a nuestra dirección artística y a nuestro equipo creativo, convertimos las necesidades de cada cliente en una puesta en escena llena de color, alegría, pasión y elegancia, donde fusionamos músicos, cantantes, actores, acróbatas y bailarines.",
                "The talent of our artists, the sparkle of our costumes, the lights and the magic that comes alive on every stage allow us to create shows that stay in the audience's memory. With our artistic direction and creative team, we turn each client's needs into a staging full of colour, joy, passion and elegance, bringing together musicians, singers, actors, acrobats and dancers.",
              )}
            </p>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <h3 className="reveal mb-5 font-display text-3xl text-primary sm:text-4xl lg:mb-4 lg:text-3xl 2xl:mb-5 2xl:text-4xl">{tr("Lo que creamos", "What we create")}</h3>
            {services.map((s, i) => (
              <article key={s.title} className="reveal grid grid-cols-[auto_minmax(0,1fr)] gap-5 border-t border-border py-5 lg:gap-4 lg:py-3.5 2xl:gap-5 2xl:py-5">
                <span className="pt-1 font-display text-xl italic text-primary">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h4 className="font-display text-2xl sm:text-[1.7rem] lg:text-2xl 2xl:text-[1.7rem]">{s.title}</h4>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="reveal mt-10 flex flex-col items-start gap-6 border-t border-border pt-8 lg:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:pt-6 2xl:mt-12 2xl:gap-12 2xl:pt-8">
          <p className="max-w-2xl font-display text-2xl leading-snug sm:text-3xl lg:text-2xl 2xl:text-3xl">{tr(
            "Diseñamos espectáculos a la medida de cada cliente, con la calidad y el profesionalismo que exige la industria internacional del entretenimiento.",
            "We design shows tailored to each client, with the quality and professionalism the international entertainment industry demands.",
          )}</p>
          <div className="w-full shrink-0 lg:w-auto"><TalentRequest proposal /></div>
        </div>
      </div>
    </section>
  );
}
