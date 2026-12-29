import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

function inviteClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "public-anon-key-placeholder";
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      flowType: "pkce",
    },
  });
}

export function isRateLimitError(message: string) {
  const lower = message.toLowerCase();
  return lower.includes("rate") || lower.includes("limit") || lower.includes("over_email") || lower.includes("security purposes");
}

export async function sendTeamInvite(email: string) {
  const normalized = email.trim().toLowerCase();
  const { data: authorized, error: authError } = await supabase.rpc("is_authorized_team_email", {
    check_email: normalized,
  });
  if (authError) return { ok: false as const, error: authError.message };
  if (!authorized) {
    return { ok: false as const, error: "Este correo no está autorizado como equipo." };
  }

  const { error } = await inviteClient().auth.signInWithOtp({
    email: normalized,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${window.location.origin}/equipo/crear-contrasena`,
    },
  });

  if (error) {
    if (isRateLimitError(error.message)) {
      return {
        ok: false as const,
        error: "Se alcanzó el límite de correos por hora. Intenta de nuevo en un rato.",
      };
    }
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const, error: null };
}
