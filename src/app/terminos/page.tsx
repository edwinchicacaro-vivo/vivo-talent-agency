import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { termsSections } from "@/lib/legal-copy";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Términos de uso del sitio y del portal de artistas de Vivo Talent Agency.",
};

export default function TermsPage() {
  return (
    <LegalDocument
      eyebrowEs="Portal de artistas"
      eyebrowEn="Artist portal"
      titleEs="Términos de uso"
      titleEn="Terms of use"
      sections={termsSections}
    />
  );
}
