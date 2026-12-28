"use client";

import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { useLang } from "@/i18n/lang";

export function AdminPlaceholder() {
  const { tr } = useLang();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <main className="flex min-h-screen items-center justify-center px-4 pt-24 text-center">
        <div className="max-w-md">
          <p className="eyebrow">{tr("Panel del equipo", "Team panel")}</p>
          <h1 className="mt-4 font-display text-5xl">{tr("En construcción", "Under construction")}</h1>
          <p className="mt-5 text-sm text-muted-foreground">
            {tr("El panel privado todavía no está disponible.", "The private panel is not available yet.")}
          </p>
          <Link href="/" className="mt-6 inline-block text-sm font-semibold text-gold hover:underline">
            {tr("Volver al sitio", "Back to the site")}
          </Link>
        </div>
      </main>
    </div>
  );
}
