import { supabase } from "@/lib/supabase/client";

function hashParams() {
  if (typeof window === "undefined") return new URLSearchParams();
  return new URLSearchParams(window.location.hash.replace(/^#/, ""));
}

export async function establishRecoverySession() {
  const url = new URL(window.location.href);
  const hash = hashParams();
  const errorDescription = url.searchParams.get("error_description") || hash.get("error_description");
  if (errorDescription) {
    return { ok: false, error: errorDescription };
  }

  // The client may already have consumed the PKCE code or implicit hash on startup.
  const initial = await supabase.auth.getSession();
  if (initial.data.session) {
    return { ok: true, error: null };
  }

  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  if (tokenHash && (!type || type === "recovery" || type === "invite" || type === "email" || type === "magiclink" || type === "signup")) {
    const otpType = type === "invite" || type === "email" || type === "magiclink" || type === "signup" ? type : "recovery";
    const { error } = await supabase.auth.verifyOtp({
      type: otpType,
      token_hash: tokenHash,
    });
    if (error) return { ok: false, error: error.message };
  }

  const code = url.searchParams.get("code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const existing = await supabase.auth.getSession();
      if (!existing.data.session) return { ok: false, error: error.message };
    }
  }

  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");
  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) return { ok: false, error: error.message };
  }

  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    return { ok: false, error: "missing_session" };
  }
  return { ok: true, error: null };
}

export function recoveryRedirectUrl() {
  return `${window.location.origin}/restablecer-contrasena`;
}
