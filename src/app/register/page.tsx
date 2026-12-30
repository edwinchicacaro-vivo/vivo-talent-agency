"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { CustomFieldInput } from "@/components/artist/CustomFieldInputs";
import { useLang } from "@/i18n/lang";
import {
  DEFAULT_FORM_CONFIG,
  customAnswerEmpty,
  fieldHelp,
  fieldLabel,
  fieldsInSection,
  type ArtistFormConfig,
  type CustomFieldAnswers,
  type CustomFieldValue,
} from "@/lib/artist-form-config";
import { loadArtistFormConfig, writePendingRegister } from "@/lib/artist-form-store";
import { isDemoMode } from "@/lib/demo";
import { consentMetadata, consentNow } from "@/lib/legal-consent";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [answers, setAnswers] = useState<CustomFieldAnswers>({});
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptSensitive, setAcceptSensitive] = useState(false);
  const [config, setConfig] = useState<ArtistFormConfig>(DEFAULT_FORM_CONFIG);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const { tr } = useLang();
  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-foreground";
  const registerFields = fieldsInSection(config, "registro");

  useEffect(() => {
    void loadArtistFormConfig().then(setConfig);
  }, []);

  function setAnswer(id: string, value: CustomFieldValue) {
    setAnswers((current) => ({ ...current, [id]: value }));
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const missing = registerFields.filter((field) => {
      if (!field.required) return false;
      if (field.id === "register_email") return !email.trim();
      if (field.id === "register_password") return password.length < 8;
      if (field.id === "register_first_name") return !firstName.trim();
      if (field.id === "register_last_name") return !lastName.trim();
      if (field.kind === "custom") return customAnswerEmpty(answers[field.id]);
      return false;
    });
    if (missing.length > 0) {
      setMessage(`${tr("Este campo es obligatorio", "This field is required")}: ${missing.map((field) => fieldLabel(field, tr)).join(", ")}`);
      setLoading(false);
      return;
    }
    if (password.length < 8) {
      setMessage(tr("La contraseña debe tener al menos 8 caracteres.", "The password must be at least 8 characters."));
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setMessage(tr("Las contraseñas no coinciden.", "The passwords do not match."));
      setLoading(false);
      return;
    }
    if (!acceptTerms || !acceptPrivacy || !acceptSensitive) {
      setMessage(tr("Debes aceptar los términos y las autorizaciones de datos para crear la cuenta.", "You must accept the terms and data authorizations to create the account."));
      setLoading(false);
      return;
    }

    const consent = consentNow();
    const pending = {
      email: email.trim(),
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      custom_fields: answers,
      consent,
    };
    writePendingRegister(pending);

    if (isDemoMode()) {
      setMessage(tr("Cuenta de demostración lista. Entra al perfil para continuar.", "Demo account ready. Open the profile to continue."));
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/perfil`,
        data: {
          first_name: pending.first_name,
          last_name: pending.last_name,
          custom_fields: pending.custom_fields,
          ...consentMetadata(consent),
        },
      },
    });

    if (error) {
      setMessage(error.message === "Failed to fetch" ? "No pudimos conectar. Inténtalo de nuevo." : error.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      const { data: profile } = await supabase.rpc("ensure_artist_profile");
      if (profile && typeof profile === "object" && "id" in profile) {
        await supabase
          .from("artist_profiles")
          .update({
            first_name: pending.first_name || null,
            last_name: pending.last_name || null,
            full_name: [pending.first_name, pending.last_name].filter(Boolean).join(" ") || null,
            custom_fields: pending.custom_fields,
            terms_accepted_at: consent.terms_accepted_at,
            privacy_accepted_at: consent.privacy_accepted_at,
            sensitive_data_accepted_at: consent.sensitive_data_accepted_at,
            legal_policy_version: consent.legal_policy_version,
          })
          .eq("id", (profile as { id: string }).id);
      }
    }

    setMessage(tr("Cuenta creada. Revisa tu correo para confirmar.", "Account created. Check your email to confirm."));
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <div className="flex min-h-screen items-center justify-center px-4 pt-24 pb-16">
        <div className="w-full max-w-md border border-border bg-stage p-8">
          <p className="eyebrow">{tr("Portal de artistas", "Artist portal")}</p>
          <h1 className="mt-4 font-display text-4xl text-foreground">{tr("Postúlate como artista", "Join the roster")}</h1>
          <p className="mt-3 text-muted-foreground">{tr("Crea tu cuenta para completar tu perfil.", "Create your account to complete your profile.")}</p>

          <form onSubmit={(event) => void handleRegister(event)} className="mt-8 space-y-4">
            {registerFields.map((field) => {
              const label = fieldLabel(field, tr);
              const help = fieldHelp(field, tr);
              if (field.id === "register_email") {
                return (
                  <div key={field.id}>
                    <label className="mb-1 block text-sm text-foreground/80">
                      {label}
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={`${fieldClass} mt-1`} />
                    </label>
                    {help ? <span className="mt-1 block text-xs text-muted-foreground">{help}</span> : null}
                  </div>
                );
              }
              if (field.id === "register_password") {
                return (
                  <div key={field.id} className="space-y-4">
                    <div>
                      <label className="mb-1 block text-sm text-foreground/80">
                        {label}
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className={`${fieldClass} mt-1`} />
                      </label>
                      {help ? <span className="mt-1 block text-xs text-muted-foreground">{help}</span> : null}
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-foreground/80">
                        {tr("Confirmar contraseña", "Confirm password")}
                        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} className={`${fieldClass} mt-1`} />
                      </label>
                    </div>
                  </div>
                );
              }
              if (field.id === "register_first_name") {
                return (
                  <div key={field.id}>
                    <label className="mb-1 block text-sm text-foreground/80">
                      {label}
                      <input value={firstName} onChange={(e) => setFirstName(e.target.value)} required className={`${fieldClass} mt-1`} />
                    </label>
                    {help ? <span className="mt-1 block text-xs text-muted-foreground">{help}</span> : null}
                  </div>
                );
              }
              if (field.id === "register_last_name") {
                return (
                  <div key={field.id}>
                    <label className="mb-1 block text-sm text-foreground/80">
                      {label}
                      <input value={lastName} onChange={(e) => setLastName(e.target.value)} required className={`${fieldClass} mt-1`} />
                    </label>
                    {help ? <span className="mt-1 block text-xs text-muted-foreground">{help}</span> : null}
                  </div>
                );
              }
              if (field.kind === "custom") {
                return (
                  <CustomFieldInput
                    key={field.id}
                    field={field}
                    value={answers[field.id]}
                    onChange={(value) => setAnswer(field.id, value)}
                    className={fieldClass}
                    tr={tr}
                    onFile={(customField, file) => setAnswer(customField.id, file.name)}
                  />
                );
              }
              return null;
            })}

            <div className="space-y-3 border border-border p-4 text-sm">
              <label className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} required />
                <span>
                  {tr("Acepto los", "I accept the")}{" "}
                  <Link href="/terminos" className="text-gold hover:underline" target="_blank">
                    {tr("Términos de uso", "Terms of use")}
                  </Link>
                  .
                </span>
              </label>
              <label className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" checked={acceptPrivacy} onChange={(e) => setAcceptPrivacy(e.target.checked)} required />
                <span>
                  {tr("Autorizo el tratamiento de mis datos personales según la", "I authorize processing of my personal data under the")}{" "}
                  <Link href="/privacidad" className="text-gold hover:underline" target="_blank">
                    {tr("Política de tratamiento de datos", "Data processing policy")}
                  </Link>
                  .
                </span>
              </label>
              <label className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" checked={acceptSensitive} onChange={(e) => setAcceptSensitive(e.target.checked)} required />
                <span>
                  {tr(
                    "Autorizo de forma expresa el tratamiento de datos sensibles (documentos de identidad, exámenes médicos, medidas, fotos y etnia si la indico). Entregarlos es opcional.",
                    "I expressly authorize processing of sensitive data (ID documents, medical exams, measurements, photos and ethnicity if I provide it). Providing them is optional.",
                  )}
                </span>
              </label>
              <p className="text-xs text-muted-foreground">
                {tr(
                  "Si el artista es menor de 18 años, el padre, la madre o el representante legal debe autorizar el registro.",
                  "If the artist is under 18, a parent or legal guardian must authorize registration.",
                )}
              </p>
            </div>

            <Button type="submit" variant="lux" size="xl" disabled={loading} className="w-full">
              {loading ? tr("Creando cuenta...", "Creating account...") : tr("Crear cuenta", "Create account")}
            </Button>
          </form>

          {message && <p className="mt-4 text-center text-sm text-muted-foreground">{message}</p>}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {tr("¿Ya tienes cuenta?", "Already have an account?")}{" "}
            <Link href="/login" className="text-gold hover:underline">{tr("Inicia sesión", "Sign in")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
