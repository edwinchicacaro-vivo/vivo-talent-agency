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
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { ok: false as const, error: "Sesión no válida." };

  const response = await fetch("/api/admin/team/invite", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      origin: window.location.origin,
    }),
  });

  let payload: { error?: string } = {};
  try {
    payload = (await response.json()) as { error?: string };
  } catch {
    payload = {};
  }

  if (!response.ok) {
    const message = payload.error || "No se pudo enviar la invitación.";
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
