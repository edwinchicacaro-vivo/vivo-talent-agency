import type { Metadata } from "next";
import { ArtistPortal } from "@/components/site/ArtistPortal";

export const metadata: Metadata = {
  title: "Postúlate como artista — Vivo Talent Agency",
  description:
    "Regístrate en el casting internacional de Vivo Talent Agency: bailarines, músicos, cantantes, acróbatas, actores y técnicos. Join the roster.",
};

export default function PostulatePage() {
  return <ArtistPortal />;
}
