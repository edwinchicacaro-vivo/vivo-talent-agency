"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Wordmark } from "@/components/site/SiteHeader";
import { useLang } from "@/i18n/lang";

export function SiteFooter() {
  const { tr } = useLang();
  const { contact, socials } = siteConfig;
  const link = "transition-colors hover:text-foreground";
  return (
    <footer id="contacto" className="section-divider section-editorial bg-stage">
      <div className="home-footer-inner mx-auto grid max-w-7xl gap-14 px-5 py-20 md:grid-cols-[1.3fr_1fr_1fr] lg:px-10">
        <div>
          <Wordmark className="text-foreground" />
          <p className="home-footer-tagline mt-7 max-w-sm font-serif text-xl font-light italic leading-snug text-foreground/80">
            {tr(
              "Talento para los grandes escenarios del mundo.",
              "Talent for the world's great stages.",
            )}
          </p>
          <p className="home-footer-meta mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {tr(
              `Más de ${siteConfig.yearsOfExperience} años de trayectoria como ${siteConfig.legacyName}.`,
              `Over ${siteConfig.yearsOfExperience} years of experience as ${siteConfig.legacyName}.`,
            )}
          </p>
          <div className="home-footer-links mt-8 flex flex-wrap gap-x-7 gap-y-2 text-[0.68rem] uppercase tracking-[0.24em]">
            <Link href="/postulate" className="text-foreground underline decoration-primary decoration-2 underline-offset-8">
              {tr("Postúlate como artista", "Join the roster")}
            </Link>
            <Link href="/admin" className={`text-muted-foreground ${link}`}>
              {tr("Acceso equipo", "Team login")}
            </Link>
          </div>
        </div>

        <div>
          <h2 className="eyebrow !text-primary-vivid">{tr("Contacto", "Contact")}</h2>
          <ul className="home-footer-list mt-6 space-y-4 text-sm text-foreground/80">
            <li>{contact.cityLine}</li>
            <li className="flex flex-col gap-1">
              {contact.phones.map((p) => (
                <a key={p.href} href={p.href} className={link}>
                  {p.label}
                </a>
              ))}
            </li>
            <li>
              <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className={link}>
                WhatsApp
              </a>
            </li>
            <li className="flex flex-col gap-1">
              {contact.emails.map((email) => (
                <a key={email} href={`mailto:${email}`} className={`break-all ${link}`}>
                  {email}
                </a>
              ))}
            </li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow !text-primary-vivid">{tr("Síguenos", "Follow us")}</h2>
          <ul className="home-footer-list mt-6 text-sm">
            {socials.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-baseline justify-between gap-4 border-b border-border py-3"
                >
                  <span className="text-foreground/85 transition-colors group-hover:text-foreground">{s.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-border px-5 py-6 text-center text-[0.65rem] uppercase tracking-[0.24em] text-muted-foreground">
        © {siteConfig.name} · Santiago de Cali, Colombia
      </div>
    </footer>
  );
}
