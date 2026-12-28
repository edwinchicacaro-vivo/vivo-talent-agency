"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/lang";
import { supabase } from "@/lib/supabase/client";

function isRateLimit(message: string) {
  const lower = message.toLowerCase();
  return lower.includes("rate") || lower.includes("limit") || lower.includes("over_email");
}

export default function TeamSignupPage() {
  const { tr } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError(tr("La contraseña debe tener al menos 8 caracteres.", "The password must be at least 8 characters."));
      setLoading(false);
      return;
    }
    if (password !== confirm) {
      setError(tr("Las contraseñas no coinciden.", "The passwords do not match."));
      setLoading(false);
      return;
    }

    const { data: authorized, error: authError } = await supabase.rpc("is_authorized_team_email", {
      check_email: email.trim(),
    });
    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }
    if (!authorized) {
      setError(tr(
        "Este correo no está autorizado como equipo. Pídele al administrador que te autorice.",
        "This email is not authorized as team. Ask the administrator to authorize you.",
      ));
      setLoading(false);
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: `${window.location.origin}/admin` },
    });

    if (signUpError) {
      if (isRateLimit(signUpError.message)) {
        setError(tr("Se alcanzó el límite de correos por hora. Intenta de nuevo en un rato.", "The hourly email limit was reached. Try again in a while."));
      } else if (signUpError.message.toLowerCase().includes("already")) {
        setError(tr("Ese correo ya tiene cuenta. Usa ¿Olvidaste tu contraseña?", "That email already has an account. Use Forgot your password?"));
      } else {
        setError(signUpError.message);
      }
      setLoading(false);
      return;
    }

    if (data.user && (data.user.identities?.length ?? 0) === 0) {
      setError(tr("Ese correo ya tiene cuenta. Usa ¿Olvidaste tu contraseña?", "That email already has an account. Use Forgot your password?"));
      setLoading(false);
      return;
    }

    setMessage(tr("Te enviamos un correo para confirmar tu cuenta.", "We sent you an email to confirm your account."));
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <div className="flex min-h-screen items-center justify-center px-4 pt-24">
        <div className="w-full max-w-md border border-border bg-stage p-8">
          <p className="eyebrow">{tr("Equipo interno", "Internal team")}</p>
          <h1 className="mt-4 font-display text-4xl text-foreground">{tr("Crear mi cuenta de equipo", "Create my team account")}</h1>
          <p className="mt-3 text-muted-foreground">
            {tr("Solo pueden registrarse los correos autorizados por el administrador.", "Only emails authorized by the administrator can register.")}
          </p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <label className="block text-sm text-foreground/80">
              {tr("Correo electrónico", "Email")}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full border border-input bg-background px-3 py-2 text-foreground" />
            </label>
            <label className="block text-sm text-foreground/80">
              {tr("Contraseña", "Password")}
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="mt-1 w-full border border-input bg-background px-3 py-2 text-foreground" />
            </label>
            <label className="block text-sm text-foreground/80">
              {tr("Confirmar contraseña", "Confirm password")}
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} className="mt-1 w-full border border-input bg-background px-3 py-2 text-foreground" />
            </label>
            <Button type="submit" variant="lux" size="xl" disabled={loading} className="w-full">
              {loading ? tr("Creando cuenta...", "Creating account...") : tr("Crear mi cuenta de equipo", "Create my team account")}
            </Button>
          </form>
          {message ? <p className="mt-4 text-center text-sm text-success">{message}</p> : null}
          {error ? <p className="mt-4 text-center text-sm text-destructive">{error}</p> : null}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link href="/login?next=/admin" className="text-gold hover:underline">{tr("Ya tengo cuenta de equipo", "I already have a team account")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
