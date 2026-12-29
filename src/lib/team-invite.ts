import { supabase } from "@/lib/supabase/client";

export function isRateLimitError(message: string) {
  const lower = message.toLowerCase();
  return lower.includes("rate") || lower.includes("limit") || lower.includes("over_email") || lower.includes("security purposes");
}

/** Invitation OTP body. No PKCE challenge, so the email link works on another device. */
export function teamInviteOtpBody(email: string) {
  return {
    email: email.trim().toLowerCase(),
    create_user: true,
    data: {},
  };
}

export function teamInviteRedirectTo(origin: string) {
  return `${origin.replace(/\/$/, "")}/equipo/crear-contrasena`;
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

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    return { ok: false as const, error: "Faltan las variables de Supabase." };
  }

  const redirectTo = teamInviteRedirectTo(window.location.origin);
  const response = await fetch(`${supabaseUrl}/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(teamInviteOtpBody(normalized)),
  });

  if (!response.ok) {
    let message = "No se pudo enviar la invitación.";
    try {
      const payload = (await response.json()) as { msg?: string; error_description?: string; message?: string };
      message = payload.msg || payload.error_description || payload.message || message;
    } catch {
      // Keep the default message when the error body is not JSON.
    }
    if (isRateLimitError(message) || response.status === 429) {
      return {
        ok: false as const,
        error: "Se alcanzó el límite de correos por hora. Intenta de nuevo en un rato.",
      };
    }
    return { ok: false as const, error: message };
  }

  return { ok: true as const, error: null };
}
