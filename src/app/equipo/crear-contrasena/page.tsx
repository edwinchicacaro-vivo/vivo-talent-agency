"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/lang";
import { checkIsAdmin } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";
import { establishRecoverySession } from "@/lib/recovery";
import { supabase } from "@/lib/supabase/client";

export default function TeamSetPasswordPage() {
  const { tr } = useLang();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [sessionOk, setSessionOk] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function prepare() {
      if (isDemoMode()) {
        if (!cancelled) {
          setSessionOk(true);
          setReady(true);
        }
        return;
      }
      const result = await establishRecoverySession();
      if (cancelled) return;
      if (!result.ok) {
        setError(
          result.error === "missing_session"
            ? tr("El enlace no es válido o ya expiró. Pide a un superadmin que reenvíe la invitación.", "This link is invalid or has expired. Ask a superadmin to resend the invitation.")
            : result.error || tr("No se pudo validar el enlace.", "The link could not be validated."),
        );
        setSessionOk(false);
      } else {
        setSessionOk(true);
      }
      setReady(true);
    }
    void prepare();
    return () => {
      cancelled = true;
    };
    // Validate the invitation link once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError(tr("La contraseña debe tener al menos 8 caracteres.", "The password must be at least 8 characters."));
      return;
    }
    if (password !== confirm) {
      setError(tr("Las contraseñas no coinciden.", "The passwords do not match."));
      return;
    }
    if (isDemoMode()) {
      router.replace("/admin");
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }
    const admin = await checkIsAdmin();
    if (!admin) {
      await supabase.auth.signOut();
      setError(tr("Esta cuenta no está autorizada como equipo.", "This account is not authorized as team."));
      setLoading(false);
      return;
    }
    router.replace("/admin");
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <div className="flex min-h-screen items-center justify-center px-4 pt-24">
        <div className="w-full max-w-md border border-border bg-stage p-8">
          <p className="eyebrow">{tr("Equipo interno", "Internal team")}</p>
          <h1 className="mt-4 font-display text-4xl text-foreground">{tr("Crear contraseña", "Create password")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{tr("Elige la contraseña de tu cuenta de equipo.", "Choose the password for your team account.")}</p>
          {!ready ? (
            <p className="mt-6 text-sm text-muted-foreground">{tr("Validando el enlace...", "Validating the link...")}</p>
          ) : sessionOk ? (
            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <label className="block text-sm text-foreground/80">
                {tr("Nueva contraseña", "New password")}
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="mt-1 w-full border border-input bg-background px-3 py-2 text-foreground" />
              </label>
              <label className="block text-sm text-foreground/80">
                {tr("Confirmar contraseña", "Confirm password")}
                <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} className="mt-1 w-full border border-input bg-background px-3 py-2 text-foreground" />
              </label>
              <Button type="submit" variant="lux" size="xl" disabled={loading} className="w-full">
                {loading ? tr("Guardando...", "Saving...") : tr("Guardar contraseña", "Save password")}
              </Button>
            </form>
          ) : (
            <div className="mt-6 text-center">
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <Link href="/equipo" className="mt-4 inline-block text-sm text-gold hover:underline">
                {tr("Volver al acceso equipo", "Back to team access")}
              </Link>
            </div>
          )}
          {sessionOk && error ? <p className="mt-4 text-center text-sm text-destructive">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
