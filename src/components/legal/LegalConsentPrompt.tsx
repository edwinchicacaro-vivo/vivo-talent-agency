"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/lang";
import { consentNow, isMinorBirthDate, type LegalConsentRecord } from "@/lib/legal-consent";

export function LegalConsentPrompt({
  birthDate,
  onAccept,
}: {
  birthDate?: string | null;
  onAccept: (consent: LegalConsentRecord) => Promise<void> | void;
}) {
  const { tr } = useLang();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [sensitive, setSensitive] = useState(false);
  const [guardian, setGuardian] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const minor = isMinorBirthDate(birthDate);

  async function submit() {
    if (!terms || !privacy || !sensitive || (minor && !guardian)) {
      setError(tr("Debes marcar todas las autorizaciones para continuar.", "You must check every authorization to continue."));
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onAccept(consentNow(minor && guardian));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : tr("No se pudo guardar la autorización.", "The authorization could not be saved."));
    }
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-foreground/50 p-4">
      <div className="w-full max-w-lg border border-border bg-stage p-6">
        <p className="eyebrow">{tr("Protección de datos", "Data protection")}</p>
        <h2 className="mt-3 font-display text-3xl">{tr("Autoriza el tratamiento de tus datos", "Authorize processing of your data")}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {tr(
            "Para seguir usando tu ficha necesitamos tu aceptación de los términos y tu autorización de datos, incluida la de datos sensibles. Entregar documentos, exámenes, medidas o fotos es opcional.",
            "To keep using your profile we need your acceptance of the terms and your data authorization, including sensitive data. Providing documents, exams, measurements or photos is optional.",
          )}
        </p>
        <div className="mt-5 space-y-3 text-sm">
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={terms} onChange={(event) => setTerms(event.target.checked)} />
            <span>
              {tr("Acepto los", "I accept the")}{" "}
              <Link href="/terminos" className="text-gold hover:underline" target="_blank">
                {tr("Términos de uso", "Terms of use")}
              </Link>
              .
            </span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={privacy} onChange={(event) => setPrivacy(event.target.checked)} />
            <span>
              {tr("Autorizo el tratamiento de mis datos personales según la", "I authorize processing of my personal data under the")}{" "}
              <Link href="/privacidad" className="text-gold hover:underline" target="_blank">
                {tr("Política de tratamiento de datos", "Data processing policy")}
              </Link>
              .
            </span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={sensitive} onChange={(event) => setSensitive(event.target.checked)} />
            <span>
              {tr(
                "Autorizo de forma expresa el tratamiento de datos sensibles (documentos de identidad, exámenes médicos, medidas, fotos y etnia si la indico). Entregarlos es opcional.",
                "I expressly authorize processing of sensitive data (ID documents, medical exams, measurements, photos and ethnicity if I provide it). Providing them is optional.",
              )}
            </span>
          </label>
          {minor ? (
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1" checked={guardian} onChange={(event) => setGuardian(event.target.checked)} />
              <span>
                {tr(
                  "Soy el padre, la madre o el representante legal y autorizo el registro y el tratamiento de datos de este menor de edad.",
                  "I am the parent or legal guardian and I authorize registration and data processing for this minor.",
                )}
              </span>
            </label>
          ) : (
            <p className="text-xs text-muted-foreground">
              {tr(
                "Si el artista es menor de 18 años, el padre, la madre o el representante legal debe autorizar el registro.",
                "If the artist is under 18, a parent or legal guardian must authorize registration.",
              )}
            </p>
          )}
        </div>
        {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
        <Button className="mt-6 w-full" variant="lux" size="xl" disabled={saving} onClick={() => void submit()}>
          {saving ? tr("Guardando...", "Saving...") : tr("Aceptar y continuar", "Accept and continue")}
        </Button>
      </div>
    </div>
  );
}
