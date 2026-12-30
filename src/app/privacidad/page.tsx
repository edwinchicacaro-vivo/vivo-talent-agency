import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { privacySections } from "@/lib/legal-copy";

export const metadata: Metadata = {
  title: "Política de tratamiento de datos personales",
  description:
    "Política de tratamiento de datos personales de Vivo Talent Agency, conforme a la Ley 81 de 2019 de Panamá y, para titulares en Colombia, a la Ley 1581 de 2012.",
};

export default function PrivacyPage() {
  return (
    <LegalDocument
      eyebrowEs="Protección de datos"
      eyebrowEn="Data protection"
      titleEs="Política de tratamiento de datos personales"
      titleEn="Personal data processing policy"
      sections={privacySections}
    />
  );
}
