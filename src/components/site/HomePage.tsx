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
import { useSiteContent } from "@/lib/site-content";
import { siteImageUnoptimized } from "@/lib/site-image";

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
  const { l } = useLang();
  const { text } = useSiteContent();
  const title = text("hero.title");
  const titleEm = text("hero.title_em");
  const body = text("hero.body");
  const apply = text("hero.cta_apply");
  return (
    <section className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-stage">
      <CoverPhotos onActiveChange={onActiveChange} />
      <div className="absolute inset-0 bg-linear-to-r from-stage via-stage/45 to-transparent" aria-hidden="true" />
      <div className="absolute inset-0 bg-linear-to-t from-stage/90 via-transparent to-stage/25" aria-hidden="true" />

      <div className="home-hero-copy relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:pb-24 lg:px-8 lg:pb-20 lg:pt-28 xl:px-10 xl:pb-24 2xl:pb-28 2xl:pt-32">
        <div className="fade-up max-w-2xl lg:max-w-[62%] xl:max-w-[56%] 2xl:max-w-[52%]">
          <h1 className="mt-8 font-display text-5xl sm:mt-10 sm:text-6xl lg:mt-6 lg:text-[3.35rem] xl:text-6xl 2xl:mt-10 2xl:text-7xl">
            {l(title)}{" "}
            <em className="italic">{l(titleEm)}</em>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground/85 sm:mt-7 sm:text-lg lg:mt-5 lg:text-base xl:text-lg 2xl:mt-7">
            {l(body)}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-10 sm:flex sm:flex-wrap sm:gap-4 lg:mt-7 lg:flex-nowrap 2xl:mt-10">
            <Button asChild variant="brand" size="xl" className="group min-w-0 w-full px-2 text-[0.55rem] tracking-[0.08em] sm:w-auto sm:px-8 sm:text-[0.7rem] sm:tracking-[0.24em] [&>span]:hidden sm:[&>span]:inline-block">
              <Link href="/postulate">
                {l(apply)}
                <Line />
              </Link>
            </Button>
            <TalentRequest cover label={text("hero.cta_talent")} />
          </div>
        </div>
      </div>
    </section>
  );
}

function TrackRecord() {
  const { l } = useLang();
  const { text } = useSiteContent();
  const aboutParagraphs = [text("about.p1"), text("about.p2")];
  const values = [
    { title: text("about.value1.title"), text: text("about.value1.text") },
    { title: text("about.value2.title"), text: text("about.value2.text") },
    { title: text("about.value3.title"), text: text("about.value3.text") },
  ];
  return (
    <section id="trayectoria" className="home-about section-divider section-editorial section-about py-16 lg:py-14 xl:py-16 2xl:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 xl:px-10">
        <div className="reveal">
          <h2 className="font-display text-5xl leading-[1.02] text-primary sm:text-6xl lg:text-5xl xl:text-6xl 2xl:text-7xl">
            {l(text("about.title"))}
          </h2>
        </div>

        <div className="mt-8 grid gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-10 xl:gap-12 2xl:mt-10 2xl:gap-16">
          <div className="reveal lg:col-span-6 lg:col-start-1">
            <div className="max-w-2xl space-y-6 text-base leading-relaxed text-muted-foreground sm:text-lg lg:space-y-5 lg:text-base xl:text-lg 2xl:space-y-6">
              {aboutParagraphs.map((paragraph) => (
                <p key={paragraph.es}>{l(paragraph)}</p>
              ))}
            </div>
          </div>

          <div className="reveal lg:col-span-5 lg:col-start-8">
            <p className="eyebrow">{l(text("about.values_eyebrow"))}</p>
            <ul className="mt-8 border-t border-border lg:mt-6 2xl:mt-8">
              {values.map((value, index) => (
                <li key={value.title.es} className="border-b border-border py-7 first:pt-0 last:pb-0 lg:py-5 2xl:py-7">
                  <div className="flex items-start gap-5">
                    <span className="pt-1 font-display text-2xl italic text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="text-base leading-relaxed text-muted-foreground">
                      <strong className="font-medium text-foreground">{l(value.title)}:</strong> {l(value.text)}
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
  const { l } = useLang();
  const { text, image, gallery } = useSiteContent();
  const categories = CATEGORIES.filter((cat) =>
    ["dancers", "musicians", "acrobats", "technicians"].includes(cat.value),
  ).map((cat) => {
    const label = text(`talent.cat.${cat.value}`);
    return {
      ...cat,
      es: label.es,
      en: label.en,
      cardTitle: label,
    };
  });
  return (
    <section id="talento" className="home-talent section-divider section-editorial bg-stage pt-16 pb-24 lg:pt-14 lg:pb-16 xl:pt-16 xl:pb-20 2xl:pt-24 2xl:pb-36">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 xl:px-10">
        <div className="reveal flex flex-col items-center text-center">
          <p className="eyebrow-stage">{l(text("talent.eyebrow"))}</p>
          <h2 className="mt-5 max-w-3xl font-display text-4xl sm:text-5xl lg:mt-4 lg:text-5xl xl:text-[3.35rem] 2xl:mt-5 2xl:text-6xl">
            {l(text("talent.title"))}{" "}
            <em className="italic">{l(text("talent.title_em"))}</em>
          </h2>
          <div className="mt-7 lg:mt-5 2xl:mt-7">
            <Ornament />
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 items-stretch gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-10 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8 xl:gap-x-5 2xl:mt-16 2xl:gap-x-6">
          {categories.map((cat, index) => {
            const detail = siteConfig.images.talentDetails[cat.value];
            const editedGallery = gallery(`talent.gallery.${cat.value}`);
            return (
            <TalentCard
              key={cat.value}
              category={cat}
              index={index}
              detailImage={{
                ...detail,
                collage: editedGallery.length ? editedGallery : "collage" in detail ? detail.collage : undefined,
              }}
              coverSrc={image(`talent.img.${cat.value}`)}
            />
            );
          })}
        </div>
        <div data-testid="talent-section-request" className="mt-10 flex flex-col items-center gap-6 sm:mt-12 lg:mt-10 lg:flex-row lg:items-center lg:justify-between lg:gap-10 2xl:mt-14">
          <p className="max-w-2xl text-center text-base leading-relaxed text-muted-foreground lg:max-w-[60%] lg:text-left">
            {l(text("talent.body"))}
          </p>
          <div className="shrink-0">
            <TalentRequest outline label={text("talent.cta")} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Productions() {
  const { l } = useLang();
  const { text, image } = useSiteContent();
  const productionSrc = image("prod.image");
  const productionAlt = text("prod.image");
  const services = [1, 2, 3, 4, 5].map((index) => ({
    title: text(`prod.service${index}.title`),
    text: text(`prod.service${index}.text`),
  }));
  return (
    <section id="producciones" data-testid="production-section" className="home-productions section-about section-divider section-editorial py-16 lg:py-14 xl:py-16 2xl:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 xl:px-10">
        <div className="reveal max-w-4xl">
            <p className="eyebrow text-[0.85rem]">{l(text("prod.eyebrow"))}</p>
            <h2 className="mt-5 font-display text-5xl sm:text-6xl lg:mt-4 lg:text-5xl xl:text-6xl 2xl:mt-5 2xl:text-7xl">
              {l(text("prod.title"))}{" "}
              <em className="italic text-primary">{l(text("prod.title_em"))}</em>
            </h2>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground sm:text-xl lg:mt-4 lg:text-base xl:text-lg 2xl:mt-5 2xl:text-xl">
              {l(text("prod.intro"))}
            </p>
        </div>

        <div className="mt-10 grid items-start gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-10 xl:gap-12 2xl:mt-12 2xl:gap-14">
          <div className="min-w-0 lg:col-span-6">
            <figure className="reveal overflow-hidden bg-stage">
              <Image
                src={productionSrc}
                width={1920}
                height={1280}
                alt={l(productionAlt)}
                className="h-auto w-full"
                sizes="(min-width: 1024px) 100vw, 200vw"
                quality={85}
                unoptimized={siteImageUnoptimized(productionSrc)}
              />
            </figure>
            <p className="reveal mt-7 text-base leading-relaxed text-muted-foreground sm:text-lg lg:mt-5 lg:text-base xl:text-lg 2xl:mt-7">
              {l(text("prod.body"))}
            </p>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <h3 className="reveal mb-5 font-display text-3xl text-primary sm:text-4xl lg:mb-4 lg:text-3xl 2xl:mb-5 2xl:text-4xl">{l(text("prod.creates_title"))}</h3>
            {services.map((s, i) => (
              <article key={s.title.es} className="reveal grid grid-cols-[auto_minmax(0,1fr)] gap-5 border-t border-border py-5 lg:gap-4 lg:py-3.5 2xl:gap-5 2xl:py-5">
                <span className="pt-1 font-display text-xl italic text-primary">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h4 className="font-display text-2xl sm:text-[1.7rem] lg:text-2xl 2xl:text-[1.7rem]">{l(s.title)}</h4>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">{l(s.text)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="reveal mt-10 flex flex-col items-start gap-6 border-t border-border pt-8 lg:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:pt-6 2xl:mt-12 2xl:gap-12 2xl:pt-8">
          <p className="max-w-2xl font-display text-2xl leading-snug sm:text-3xl lg:text-2xl 2xl:text-3xl">{l(text("prod.closing"))}</p>
          <div className="w-full shrink-0 lg:w-auto"><TalentRequest proposal label={text("prod.cta")} /></div>
        </div>
      </div>
    </section>
  );
}
