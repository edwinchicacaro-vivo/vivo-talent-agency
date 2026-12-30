"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageSwitch } from "@/components/site/LanguageSwitch";
import { VivoLogo } from "@/components/site/VivoLogo";
import { useLang } from "@/i18n/lang";
import { checkIsAdmin, getTeamProfile, type TeamProfile } from "@/lib/auth";
import { DEMO_ARTIST_SESSION, isDemoMode } from "@/lib/demo";
import { ThemeMenuItem, ThemeToggle } from "@/lib/work-theme";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { useSiteContent } from "@/lib/site-content";
import { siteImageUnoptimized } from "@/lib/site-image";

function teamRoleLabel(role: TeamProfile["role"]) {
  if (role === "superadmin") return "Superadministrador";
  if (role === "editor") return "Editor";
  return "Solo lectura";
}

function avatarLetter(name: string | null | undefined, email?: string | null) {
  const source = name?.trim() || email || "?";
  return source.charAt(0).toUpperCase();
}

type ArtistAccount = {
  name: string;
  email: string | null;
};

/** Brand lockup: the Vivo script mark with the agency name set as its tag. */
export function Wordmark({ className, tone = "brand" }: { className?: string; tone?: "brand" | "header" }) {
  const header = tone === "header";
  return (
    <span className={cn("flex items-end gap-1.5 sm:gap-2.5", header ? "text-foreground" : "text-primary", className)}>
      <VivoLogo className={header ? "h-12 w-auto sm:h-[3.15rem]" : "h-11 w-auto sm:h-10"} />
      <span className={cn(
        "mb-0.5 whitespace-nowrap font-serif uppercase text-current opacity-80 sm:mb-1",
        header
          ? "text-[0.56rem] tracking-[0.16em] sm:text-[0.68rem] sm:tracking-[0.42em]"
          : "text-[0.52rem] tracking-[0.16em] sm:text-[0.6rem] sm:tracking-[0.42em]",
      )}>
        Talent Agency
      </span>
    </span>
  );
}

const NAV = [
  { href: "/#trayectoria", key: "nav.about" },
  { href: "/#talento", key: "nav.talent" },
  { href: "/#producciones", key: "nav.productions" },
  { href: "/postulate", key: "nav.apply" },
  { href: "/#contacto", key: "nav.contact" },
] as const;

export function SiteHeader({ page, coverIndex = 0 }: { page: "home" | "artists"; coverIndex?: number }) {
  const { tr, l } = useLang();
  const { text, image } = useSiteContent();
  const coverSlides = siteConfig.images.cover.map((slide, index) => ({
    ...slide,
    src: image(`hero.cover.${index + 1}`) || slide.src,
  }));
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [team, setTeam] = useState<TeamProfile | null>(null);
  const [artist, setArtist] = useState<ArtistAccount | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadTeam() {
      if (isDemoMode() && pathname.startsWith("/perfil")) {
        if (!cancelled) {
          setTeam(null);
          setArtist({
            name: DEMO_ARTIST_SESSION.artistic_name || [DEMO_ARTIST_SESSION.first_name, DEMO_ARTIST_SESSION.last_name].filter(Boolean).join(" ") || DEMO_ARTIST_SESSION.full_name || "Artista",
            email: DEMO_ARTIST_SESSION.email ?? null,
          });
        }
        return;
      }
      const profile = await getTeamProfile();
      if (cancelled) return;
      setTeam(profile);
      if (profile) {
        setArtist(null);
        return;
      }
      if (isDemoMode()) {
        setArtist(null);
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || (await checkIsAdmin())) {
        if (!cancelled) setArtist(null);
        return;
      }
      const { data } = await supabase
        .from("artist_profiles")
        .select("artistic_name, first_name, last_name, full_name, email")
        .eq("user_id", user.id)
        .maybeSingle();
      if (cancelled) return;
      setArtist({
        name: data?.artistic_name || [data?.first_name, data?.last_name].filter(Boolean).join(" ") || data?.full_name || user.email || "Artista",
        email: data?.email || user.email || null,
      });
    }
    void loadTeam();
    if (isDemoMode()) {
      return () => {
        cancelled = true;
      };
    }
    const { data } = supabase.auth.onAuthStateChange(() => {
      void loadTeam();
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [pathname]);

  async function signOutTeam() {
    setOpen(false);
    if (!isDemoMode()) await supabase.auth.signOut();
    setTeam(null);
    setArtist(null);
    router.push("/");
  }

  async function signOutArtist() {
    setOpen(false);
    if (!isDemoMode()) await supabase.auth.signOut();
    setArtist(null);
    router.push("/");
  }

  const solid = page !== "home" || scrolled || open;
  const navLink = "whitespace-nowrap text-[0.58rem] uppercase tracking-[0.12em] text-foreground/80 transition-colors hover:text-foreground xl:text-[0.64rem] xl:tracking-[0.16em] 2xl:text-[0.68rem] 2xl:tracking-[0.2em]";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        solid ? "border-b border-border bg-stage/92 py-2" : "py-3.5",
      )}
    >
      {page === "home" && scrolled && !open ? (
        <div aria-hidden="true" data-testid="menu-photo" className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
          {coverSlides.map((slide, index) => (
            <Image
              key={`${slide.src}-${index}`}
              src={slide.src}
              alt=""
              fill
              sizes="192vw"
              quality={90}
              unoptimized={siteImageUnoptimized(slide.src)}
              className={cn("object-cover transition-opacity duration-[1800ms]", coverIndex === index ? "opacity-100" : "opacity-0")}
              style={{ objectPosition: slide.position }}
            />
          ))}
          <div className="absolute inset-0 bg-linear-to-r from-stage via-stage/65 to-stage/45" />
        </div>
      ) : null}
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5 lg:gap-3 lg:px-6 xl:gap-4 xl:px-8 2xl:px-10">
        <Link href="/" aria-label="Vivo Talent Agency" className="shrink-0" onClick={() => setOpen(false)}>
          <Wordmark tone="header" />
        </Link>

        <nav className="hidden items-center gap-3 lg:flex xl:gap-4 2xl:gap-6" aria-label={tr("Principal", "Main")}>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={navLink}>
              {l(text(item.key))}
            </Link>
          ))}
        </nav>

        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <LanguageSwitch className="lg:min-h-8" />
          {pathname.startsWith("/admin") || pathname.startsWith("/perfil") ? <ThemeToggle /> : null}
          {team ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  data-account-avatar=""
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground"
                  aria-label={tr("Cuenta del equipo", "Team account")}
                >
                  {avatarLetter(team.name, team.email)}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-none border-border bg-stage p-3 text-foreground">
                <div className="px-2 pb-3">
                  <p className="text-sm text-foreground">{team.name?.trim() || team.email}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{team.email}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.16em] text-primary">{teamRoleLabel(team.role)}</p>
                </div>
                <DropdownMenuItem asChild className="cursor-pointer rounded-none px-2 py-2 text-sm">
                  <Link href="/admin">{tr("Ir al panel", "Go to the panel")}</Link>
                </DropdownMenuItem>
                {pathname.startsWith("/admin") || pathname.startsWith("/perfil") ? <ThemeMenuItem /> : null}
                <DropdownMenuItem className="cursor-pointer rounded-none px-2 py-2 text-sm" onSelect={() => void signOutTeam()}>
                  {tr("Cerrar sesión", "Sign out")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : artist ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  data-account-avatar=""
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground"
                  aria-label={tr("Cuenta del artista", "Artist account")}
                >
                  {avatarLetter(artist.name, artist.email)}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-none border-border bg-stage p-3 text-foreground">
                <div className="px-2 pb-3">
                  <p className="text-sm text-foreground">{artist.name}</p>
                </div>
                <DropdownMenuItem asChild className="cursor-pointer rounded-none px-2 py-2 text-sm">
                  <Link href="/perfil">{tr("Ver perfil", "View profile")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer rounded-none px-2 py-2 text-sm">
                  <Link href="/perfil?editar=1">{tr("Editar perfil", "Edit profile")}</Link>
                </DropdownMenuItem>
                {pathname.startsWith("/admin") || pathname.startsWith("/perfil") ? <ThemeMenuItem /> : null}
                <DropdownMenuItem className="cursor-pointer rounded-none px-2 py-2 text-sm" onSelect={() => void signOutArtist()}>
                  {tr("Cerrar sesión", "Sign out")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="brand" size="sm" className="h-8 shrink-0 px-2.5 text-[0.6rem] tracking-[0.12em] sm:px-4 sm:text-[0.65rem] sm:tracking-[0.24em]">
              <Link href="/acceso">{tr("Acceder", "Account access")}</Link>
            </Button>
          )}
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
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} className="block font-display text-[1.85rem] leading-tight sm:text-3xl">
                  {l(text(item.key))}
                </Link>
              </li>
            ))}
          </ul>
          {team ? (
            <div className="mt-8 border-t border-border pt-6">
              <p className="text-base text-foreground">{team.name?.trim() || team.email}</p>
              <p className="mt-1 text-sm text-muted-foreground">{team.email}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.16em] text-primary">{teamRoleLabel(team.role)}</p>
              <Link href="/admin" onClick={() => setOpen(false)} className="mt-5 block text-sm uppercase tracking-[0.16em] text-foreground">
                {tr("Ir al panel", "Go to the panel")}
              </Link>
              <button type="button" onClick={() => void signOutTeam()} className="mt-4 block text-sm uppercase tracking-[0.16em] text-foreground">
                {tr("Cerrar sesión", "Sign out")}
              </button>
            </div>
          ) : artist ? (
            <div className="mt-8 border-t border-border pt-6">
              <p className="text-base text-foreground">{artist.name}</p>
              <Link href="/perfil" onClick={() => setOpen(false)} className="mt-5 block text-sm uppercase tracking-[0.16em] text-foreground">
                {tr("Ver perfil", "View profile")}
              </Link>
              <Link href="/perfil?editar=1" onClick={() => setOpen(false)} className="mt-4 block text-sm uppercase tracking-[0.16em] text-foreground">
                {tr("Editar perfil", "Edit profile")}
              </Link>
              <button type="button" onClick={() => void signOutArtist()} className="mt-4 block text-sm uppercase tracking-[0.16em] text-foreground">
                {tr("Cerrar sesión", "Sign out")}
              </button>
            </div>
          ) : (
            <Button asChild variant="brand" size="xl" className="mt-8 w-full">
              <Link href="/acceso" onClick={() => setOpen(false)}>
                {tr("Acceder", "Account access")}
              </Link>
            </Button>
          )}
        </nav>
      ) : null}
    </header>
  );
}
