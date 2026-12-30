import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Perfil de artista",
  description: "Ficha privada del artista en Vivo Talent Agency.",
  robots: { index: false, follow: false },
};

export default function PerfilLayout({ children }: { children: ReactNode }) {
  return children;
}
