"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Wordmark } from "@/components/site/SiteHeader";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { useLang } from "@/i18n/lang";
import { phoneLinks } from "@/lib/site-content-catalog";
import { useSiteContent } from "@/lib/site-content";

export function SiteFooter() {
  const { l } = useLang();
  const { text } = useSiteContent();
  const link = "transition-colors hover:text-foreground";
  const phones = [1, 2].map((index) => {
    const display = text(`contact.phone${index}.display`).es;
    const label = text(`contact.phone${index}.label`);
    return { display, label, ...phoneLinks(display) };
  });
  const emails = [text("contact.email1").es, text("contact.email2").es].filter(Boolean);
  const instagram = siteConfig.socials[0];
  return (
    <footer id="contacto" className="section-divider section-editorial bg-stage">
      <div className="home-footer-inner mx-auto grid max-w-7xl gap-14 px-5 py-20 md:grid-cols-[1.3fr_1fr_1fr] lg:gap-10 lg:px-8 lg:py-14 xl:px-10 xl:py-16 2xl:gap-14 2xl:py-20">
        <div>
          <Wordmark className="text-foreground" />
          <p className="mt-7 max-w-sm font-serif text-xl font-light italic leading-snug text-foreground/80">
            {l(text("contact.tagline"))}
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {l(text("contact.years"))}
          </p>
          <div className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-[0.68rem] uppercase tracking-[0.24em]">
            <Link href="/equipo" className={`text-muted-foreground ${link}`}>
              {l(text("contact.team"))}
            </Link>
            <Link href="/postulate" className="text-foreground underline decoration-primary decoration-2 underline-offset-8">
              {l(text("contact.apply"))}
            </Link>
            <Link href="/privacidad" className={`text-muted-foreground ${link}`}>
              {l({ es: "Privacidad", en: "Privacy" })}
            </Link>
            <Link href="/terminos" className={`text-muted-foreground ${link}`}>
              {l({ es: "Términos", en: "Terms" })}
            </Link>
          </div>
        </div>

        <div>
          <h2 className="eyebrow !text-primary-vivid">{l(text("contact.heading"))}</h2>
          <ul className="mt-6 space-y-4 text-sm text-foreground/80">
            <li>{l(text("contact.city"))}</li>
            <li>{l(text("contact.city_panama"))}</li>
            <li className="flex flex-col gap-3">
              {phones.map((phone) => (
                <div key={phone.href} className="flex items-center gap-2">
                  <a href={phone.href} className={link}>
                    <span className="block text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
                      {l(phone.label)}
                    </span>
                    {phone.display}
                  </a>
                  <a
                    href={phone.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp ${l(phone.label)}`}
                    className={`inline-flex size-8 items-center justify-center ${link}`}
                  >
                    <WhatsAppIcon className="size-4" />
                  </a>
                </div>
              ))}
            </li>
            <li className="flex flex-col gap-1">
              {emails.map((email) => (
                <a key={email} href={`mailto:${email}`} className={`break-all ${link}`}>
                  {email}
                </a>
              ))}
            </li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow !text-primary-vivid">{l(text("contact.follow"))}</h2>
          <ul className="mt-6 text-sm">
            <li>
              <a
                href={instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-baseline justify-between gap-4 border-b border-border py-3"
              >
                <span className="text-foreground/85 transition-colors group-hover:text-foreground">{instagram.name}</span>
                <span className="truncate text-xs text-muted-foreground">{text("contact.instagram").es}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border px-5 py-6 text-center text-[0.65rem] uppercase tracking-[0.24em] text-muted-foreground">
        © {siteConfig.name} · {text("contact.city").es} · {text("contact.city_panama").es}
      </div>
    </footer>
  );
}
