"use client";

import Link from "next/link";
import { PostulateStrip } from "@/components/site/PostulateStrip";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useLang } from "@/i18n/lang";
import { useSiteContent } from "@/lib/site-content";

export function ArtistPortal() {
  const { tr, l } = useLang();
  const { text } = useSiteContent();
  const tips = [1, 2, 3, 4].map((index) => ({
    title: text(`post.tip${index}.title`),
    text: text(`post.tip${index}.text`),
  }));
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <main>
        <section className="pb-12 pt-24 lg:pb-14 lg:pt-28">
          <div className="fade-up mx-auto max-w-3xl px-5 text-center lg:px-10">
            <p className="eyebrow text-[0.78rem] font-medium !text-primary">{l(text("post.eyebrow"))}</p>
            <h1 className="mt-3 font-display text-[2.15rem] leading-tight sm:text-4xl lg:text-[2.55rem]">
              {l(text("post.title"))} <em className="italic">{l(text("post.title_em"))}</em>
            </h1>
          </div>
          <PostulateStrip />
          <div className="mx-auto mt-5 flex max-w-7xl flex-col gap-5 px-5 lg:flex-row lg:items-center lg:gap-10 lg:px-10">
            <p className="text-left text-base leading-relaxed text-muted-foreground lg:w-[65%]">
              {l(text("post.body"))}
            </p>
            <div className="lg:flex lg:w-[35%] lg:justify-end">
              <Button asChild variant="brand" size="xl" className="w-full focus-visible:bg-primary focus-visible:text-primary-foreground lg:w-auto">
                <Link href="/register">{l(text("post.cta"))}</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="bg-stage px-5 py-20 lg:px-10 lg:py-28" aria-labelledby="guia">
          <div className="mx-auto max-w-6xl">
            <p className="eyebrow">{l(text("post.guide_eyebrow"))}</p>
            <h2 id="guia" className="mt-4 font-display text-3xl sm:text-5xl">
              {l(text("post.guide_title"))}
            </h2>
            <ol className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
              {tips.map((tip, i) => (
                <li key={tip.title.es} className="border-t border-border py-7">
                  <span className="font-display text-2xl italic text-primary">{i + 1}</span>
                  <h3 className="mt-3 font-display text-2xl">{l(tip.title)}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{l(tip.text)}</p>
                </li>
              ))}
            </ol>

            <div className="mt-6 border border-border p-6 sm:p-8">
              <p className="eyebrow">{l(text("post.ref_eyebrow"))}</p>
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
                  {l(text("post.ref_empty"))}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 lg:px-10 lg:py-28" aria-label={tr("Formulario de casting", "Casting form")}>
          <div className="mx-auto max-w-3xl border border-border bg-stage p-8 sm:p-12">
            <p className="eyebrow">{l(text("post.form_eyebrow"))}</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">
              {l(text("post.form_title"))}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              {l(text("post.form_body"))}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="brand" size="xl">
                <Link href="/register">{l(text("post.form_cta"))}</Link>
              </Button>
              <Button asChild variant="luxOutline" size="xl">
                <Link href="/login">{l(text("post.form_login"))}</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
