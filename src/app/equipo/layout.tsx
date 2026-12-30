import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Acceso equipo",
  description: "Entrada privada del equipo de Vivo Talent Agency.",
  robots: { index: false, follow: false },
};

export default function EquipoLayout({ children }: { children: ReactNode }) {
  return children;
}
