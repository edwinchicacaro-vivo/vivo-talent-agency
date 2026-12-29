"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/lang";
import { checkIsAdmin } from "@/lib/auth";
import { supabase } from "@/lib/supabase/client";

export default function TeamLoginPage() {
  const { tr } = useLang();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage(error.message === "Failed to fetch" ? tr("No pudimos conectar. Inténtalo de nuevo.", "We could not connect. Please try again.") : error.message);
      setLoading(false);
      return;
    }

    const admin = await checkIsAdmin();
    if (!admin) {
      await supabase.auth.signOut();
      setMessage(tr("Esta entrada es solo para el equipo autorizado.", "This entrance is only for the authorized team."));
      setLoading(false);
      return;
    }

    router.push("/admin");
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <div className="flex min-h-screen items-center justify-center px-4 pt-24">
        <div className="w-full max-w-md border border-border bg-stage p-8">
          <p className="eyebrow">{tr("Equipo interno", "Internal team")}</p>
          <h1 className="mt-4 font-display text-4xl text-foreground">{tr("Acceso equipo", "Team access")}</h1>
          <p className="mt-3 text-muted-foreground">{tr("Entra con la cuenta que te creó un superadmin.", "Sign in with the account a superadmin created for you.")}</p>
          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <label className="block text-sm text-foreground/80">
              {tr("Correo electrónico", "Email")}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full border border-input bg-background px-3 py-2 text-foreground" />
            </label>
            <label className="block text-sm text-foreground/80">
              {tr("Contraseña", "Password")}
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1 w-full border border-input bg-background px-3 py-2 text-foreground" />
            </label>
            <Button type="submit" variant="lux" size="xl" disabled={loading} className="w-full">
              {loading ? tr("Entrando...", "Signing in...") : tr("Entrar", "Sign in")}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm">
            <Link href="/recuperar-contrasena?next=/equipo" className="text-gold hover:underline">
              {tr("¿Olvidaste tu contraseña?", "Forgot your password?")}
            </Link>
          </p>
          {message ? <p className="mt-4 text-center text-sm text-destructive">{message}</p> : null}
        </div>
      </div>
    </div>
  );
}
