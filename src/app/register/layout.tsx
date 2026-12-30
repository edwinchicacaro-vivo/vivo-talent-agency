import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Registro de artistas",
  description: "Crea tu cuenta de artista en Vivo Talent Agency y completa tu ficha para convocatorias internacionales.",
};

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
