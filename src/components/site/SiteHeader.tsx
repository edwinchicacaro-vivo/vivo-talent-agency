"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitch } from "@/components/site/LanguageSwitch";
import { VivoLogo } from "@/components/site/VivoLogo";
import { useLang } from "@/i18n/lang";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

/** Brand lockup: the Vivo script mark with the agency name set as its tag. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-end gap-1.5 text-foreground sm:gap-2.5", className)}>
      <VivoLogo className="h-8 w-auto sm:h-10" />
      <span className="mb-0.5 whitespace-nowrap font-serif text-[0.4rem] uppercase tracking-[0.14em] text-current opacity-80 sm:mb-1 sm:text-[0.6rem] sm:tracking-[0.42em]">
        Talent Agency
      </span>
    </span>
  );
}

const NAV = [
  { hash: "trayectoria", es: "Trayectoria", en: "Track record" },
  { hash: "talento", es: "Talento", en: "Talent" },
  { hash: "producciones", es: "Producciones", en: "Productions" },
  { hash: "contacto", es: "Contacto", en: "Contact" },
] as const;

export function SiteHeader({ page, coverIndex = 0 }: { page: "home" | "artists"; coverIndex?: number }) {
  const { tr, l } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = page !== "home" || scrolled || open;
  const navLink = "text-[0.68rem] uppercase tracking-[0.24em] text-foreground/80 transition-colors hover:text-foreground";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        solid ? "border-b border-border bg-stage/92 py-3" : "py-5",
      )}
    >
      {page === "home" && scrolled && !open ? (
        <div aria-hidden="true" data-testid="menu-photo" className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
          {siteConfig.images.cover.map((slide, index) => (
            <Image
              key={slide.src}
              src={slide.src}
              alt=""
              fill
              sizes="82vw"
              className={cn("object-cover transition-opacity duration-[1800ms]", coverIndex === index ? "opacity-100" : "opacity-0")}
              style={{ objectPosition: slide.position }}
            />
          ))}
          <div className="absolute inset-0 bg-linear-to-r from-stage via-stage/65 to-stage/45" />
        </div>
      ) : null}
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5 lg:px-10">
        <Link href="/" aria-label="Vivo Talent Agency" className="shrink-0" onClick={() => setOpen(false)}>
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label={tr("Principal", "Main")}>
          {NAV.map((item) => (
            <Link key={item.hash} href={`/#${item.hash}`} className={navLink}>
              {l(item)}
            </Link>
          ))}
          <Link href="/postulate" className={navLink}>
            {tr("Artistas", "Artists")}
          </Link>
        </nav>

        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <LanguageSwitch />
          <Button asChild variant={solid ? "lux" : "luxOutline"} size="sm" className="shrink-0 px-2.5 text-[0.6rem] tracking-[0.12em] sm:px-4 sm:text-[0.65rem] sm:tracking-[0.24em]">
            <Link href="/acceso">{tr("Acceder", "Account access")}</Link>
          </Button>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center text-foreground lg:hidden"
            aria-label={open ? tr("Cerrar menú", "Close menu") : tr("Abrir menú", "Open menu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" strokeWidth={1} /> : <Menu className="size-6" strokeWidth={1} />}
          </button>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-border px-5 pb-10 pt-6 lg:hidden" aria-label={tr("Móvil", "Mobile")}>
          <ul className="flex flex-col gap-4">
            {NAV.map((item) => (
              <li key={item.hash}>
                <Link href={`/#${item.hash}`} onClick={() => setOpen(false)} className="font-display text-3xl">
                  {l(item)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/postulate" onClick={() => setOpen(false)} className="font-display text-3xl italic">
                {tr("Postúlate como artista", "Join the roster")}
              </Link>
            </li>
          </ul>
          <Button asChild variant="lux" size="xl" className="mt-8 w-full">
            <Link href="/acceso" onClick={() => setOpen(false)}>
              {tr("Acceder", "Account access")}
            </Link>
          </Button>
        </nav>
      ) : null}
    </header>
  );
}
