"use client";

import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { useLang } from "@/i18n/lang";
import type { LegalSection } from "@/lib/legal-copy";

export function LegalDocument({
  eyebrowEs,
  eyebrowEn,
  titleEs,
  titleEn,
  sections,
}: {
  eyebrowEs: string;
  eyebrowEn: string;
  titleEs: string;
  titleEn: string;
  sections: LegalSection[];
}) {
  const { tr } = useLang();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <main className="mx-auto max-w-3xl px-5 pb-20 pt-32 lg:px-10">
        <p className="eyebrow">{tr(eyebrowEs, eyebrowEn)}</p>
        <h1 className="mt-4 font-display text-4xl text-foreground sm:text-5xl">{tr(titleEs, titleEn)}</h1>
        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.title.es}>
              <h2 className="font-display text-2xl text-foreground">{tr(section.title.es, section.title.en)}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.es} className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {tr(paragraph.es, paragraph.en)}
                </p>
              ))}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
