"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { AdminAccessProvider, type AdminRole } from "@/lib/admin-access";
import { getAdminRole, getSessionUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";
import { ThemeToggle } from "@/lib/work-theme";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Inicio" },
  { href: "/admin/artistas", label: "Artistas" },
  { href: "/admin/contratos", label: "Contratos" },
  { href: "/admin/ofertas", label: "Ofertas y comunicados" },
  { href: "/admin/sitio", label: "Sitio web", superadminOnly: true },
  { href: "/admin/formulario", label: "Formulario de artistas", superadminOnly: true },
  { href: "/admin/equipo", label: "Equipo", superadminOnly: true },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<AdminRole>("lectura");

  useEffect(() => {
    let cancelled = false;
    async function guard() {
      if (isDemoMode()) {
        if (!cancelled) {
          setEmail("director@vivoentretenimiento.co");
          setRole("superadmin");
          setReady(true);
        }
        return;
      }
      const user = await getSessionUser();
      if (!user) {
        router.replace("/equipo");
        return;
      }
      const nextRole = await getAdminRole();
      if (!nextRole) {
        router.replace("/perfil");
        return;
      }
      if ((pathname.startsWith("/admin/equipo") || pathname.startsWith("/admin/sitio") || pathname.startsWith("/admin/formulario")) && nextRole !== "superadmin") {
        router.replace("/admin");
        return;
      }
      if (!cancelled) {
        setEmail(user.email ?? null);
        setRole(nextRole);
        setReady(true);
      }
    }
    void guard();
    return () => {
      cancelled = true;
    };
  }, [router, pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page="artists" />
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-32 lg:px-10">
        {!ready ? (
          <p className="text-sm text-muted-foreground">Comprobando acceso del equipo...</p>
        ) : (
          <AdminAccessProvider role={role}>
            <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Panel del equipo</p>
                <h1 className="mt-3 font-display text-4xl sm:text-5xl">Administración</h1>
                <p className="mt-2 text-sm text-muted-foreground">{email}</p>
              </div>
              <div className="flex items-center gap-3">
              <ThemeToggle />
              <Button
                variant="luxOutline"
                onClick={() => {
                  if (isDemoMode()) {
                    router.push("/");
                    return;
                  }
                  void supabase.auth.signOut().then(() => router.push("/"));
                }}
              >
                Cerrar sesión
              </Button>
              </div>
            </div>
            <nav className="mb-8 flex flex-wrap gap-2" aria-label="Secciones del panel">
              {NAV.filter((item) => !item.superadminOnly || role === "superadmin").map((item) => {
                const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "border px-4 py-2 text-[0.68rem] uppercase tracking-[0.18em] transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div>{children}</div>
          </AdminAccessProvider>
        )}
      </div>
    </div>
  );
}
