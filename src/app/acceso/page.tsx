import type { Metadata } from "next";
import { AccessPage } from "@/components/site/AccessPage";

export const metadata: Metadata = {
  title: "Acceso de artistas y equipo — Vivo Talent Agency",
  description: "Registro de artistas, acceso a tu perfil y entrada del equipo de Vivo Talent Agency.",
  robots: { index: false },
};

export default function AccesoRoute() {
  return <AccessPage />;
}
