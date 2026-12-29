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

function linkError() {
  const url = new URL(window.location.href);
  const hash = hashParams();
  return url.searchParams.get("error_description") || hash.get("error_description");
}

function hasInviteLink() {
  const url = new URL(window.location.href);
  const hash = hashParams();
  return Boolean(
    url.searchParams.get("token_hash") ||
      url.searchParams.get("code") ||
      hash.get("access_token") ||
      hash.get("refresh_token"),
  );
}

/**
 * Opens a session only from the invitation link.
 * An existing admin session is ignored when the link is missing or invalid.
 */
export async function establishInviteSession() {
  const errorDescription = linkError();
  if (errorDescription) {
    await supabase.auth.signOut();
    return { ok: false, error: errorDescription };
  }

  if (!hasInviteLink()) {
    await supabase.auth.signOut();
    return { ok: false, error: "missing_session" };
  }

  const url = new URL(window.location.href);
  const hash = hashParams();
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  if (tokenHash) {
    const otpType = type === "invite" || type === "signup" || type === "recovery" ? type : "email";
    const { error } = await supabase.auth.verifyOtp({
      type: otpType,
      token_hash: tokenHash,
    });
    if (error) {
      await supabase.auth.signOut();
      return { ok: false, error: error.message };
    }
  }

  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");
  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) {
      await supabase.auth.signOut();
      return { ok: false, error: error.message };
    }
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
  }

  const code = url.searchParams.get("code");
  if (code && !accessToken) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      await supabase.auth.signOut();
      return { ok: false, error: error.message };
    }
  }

  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    return { ok: false, error: "missing_session" };
  }
  return { ok: true, error: null };
}

export function recoveryRedirectUrl(next?: string | null) {
  const url = new URL("/restablecer-contrasena", window.location.origin);
  if (next === "/equipo") url.searchParams.set("next", "/equipo");
  return url.toString();
}
