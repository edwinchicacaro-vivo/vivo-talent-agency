import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { WorkThemeProvider } from "@/lib/work-theme";

export const metadata: Metadata = {
  title: "Panel del equipo — Vivo Talent Agency",
  description: "Acceso privado del equipo de Vivo Talent Agency.",
  robots: { index: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <WorkThemeProvider>
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </WorkThemeProvider>
  );
}
