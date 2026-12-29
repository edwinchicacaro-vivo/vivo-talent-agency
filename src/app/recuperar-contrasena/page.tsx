"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/lang";
import { recoveryRedirectUrl } from "@/lib/recovery";
import { supabase } from "@/lib/supabase/client";

export default function RecoverPasswordPage() {
  const { tr } = useLang();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const teamRecovery = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("next") === "/equipo",
    () => false,
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    const next = new URLSearchParams(window.location.search).get("next");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: recoveryRedirectUrl(next),
    });
    if (resetError) {
      setError(
        resetError.message === "Failed to fetch"
          ? tr("No pudimos conectar. Inténtalo de nuevo.", "We could not connect. Please try again.")
          : resetError.message,
      );
    } else {
      setMessage(
        tr(
          "Te enviamos un correo con un enlace para crear una nueva contraseña",
          "We sent you an email with a link to create a new password",
        ),
      );
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <div className="flex min-h-screen items-center justify-center px-4 pt-24">
        <div className="w-full max-w-md border border-border bg-stage p-8">
          <p className="eyebrow">{tr("Acceso", "Access")}</p>
          <h1 className="mt-4 font-display text-4xl text-foreground">{tr("Recuperar contraseña", "Reset password")}</h1>
          <p className="mt-3 text-muted-foreground">
            {tr("Escribe el correo de tu cuenta y te enviaremos un enlace.", "Enter your account email and we will send you a link.")}
          </p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="mb-1 block text-sm text-foreground/80">{tr("Correo electrónico", "Email")}</label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full border border-input bg-background px-3 py-2 text-foreground"
              />
            </div>
            <Button type="submit" variant="lux" size="xl" disabled={loading} className="w-full">
              {loading ? tr("Enviando...", "Sending...") : tr("Enviar enlace", "Send link")}
            </Button>
          </form>
          {message ? <p className="mt-4 text-center text-sm text-success">{message}</p> : null}
          {error ? <p className="mt-4 text-center text-sm text-destructive">{error}</p> : null}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link href={teamRecovery ? "/equipo" : "/login"} className="text-gold hover:underline">
              {tr("Volver a iniciar sesión", "Back to sign in")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
