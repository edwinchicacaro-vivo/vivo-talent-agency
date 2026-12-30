import { isDemoMode } from "@/lib/demo";
import { DEFAULT_FORM_CONFIG, mergeFormConfig, type ArtistFormConfig } from "@/lib/artist-form-config";
import { supabase } from "@/lib/supabase/client";

const DEMO_KEY = "vivo-artist-form-config";
const DEMO_ANSWERS_KEY = "vivo-demo-custom-fields";
const PENDING_REGISTER_KEY = "vivo-pending-register";
const CONFIG_ID = "default";

export type PendingRegisterPayload = {
  email: string;
  first_name: string;
  last_name: string;
  custom_fields: Record<string, string | number | boolean | string[] | null>;
  consent?: {
    terms_accepted_at: string;
    privacy_accepted_at: string;
    sensitive_data_accepted_at: string;
    legal_policy_version: string;
    guardian_authorized_at?: string | null;
  };
};

export async function loadArtistFormConfig(): Promise<ArtistFormConfig> {
  if (isDemoMode()) {
    if (typeof window === "undefined") return DEFAULT_FORM_CONFIG;
    try {
      const raw = window.localStorage.getItem(DEMO_KEY);
      return raw ? mergeFormConfig(JSON.parse(raw)) : DEFAULT_FORM_CONFIG;
    } catch {
      return DEFAULT_FORM_CONFIG;
    }
  }
  const { data, error } = await supabase.from("artist_form_config").select("config").eq("id", CONFIG_ID).maybeSingle();
  if (error || !data?.config) return DEFAULT_FORM_CONFIG;
  return mergeFormConfig(data.config);
}

export function readDemoCustomFields(artistId: string): Record<string, string | number | boolean | string[] | null> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(DEMO_ANSWERS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Record<string, unknown>>) : {};
    const row = all[artistId] ?? {};
    const next: Record<string, string | number | boolean | string[] | null> = {};
    for (const [key, value] of Object.entries(row)) {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean" || value == null) next[key] = value as string | number | boolean | null;
      else if (Array.isArray(value)) next[key] = value.map((item) => String(item ?? "")).filter(Boolean);
    }
    return next;
  } catch {
    return {};
  }
}

export function writeDemoCustomFields(artistId: string, answers: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(DEMO_ANSWERS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Record<string, unknown>>) : {};
    all[artistId] = answers;
    window.localStorage.setItem(DEMO_ANSWERS_KEY, JSON.stringify(all));
  } catch {
    /* ignore demo persistence errors */
  }
}

export function writePendingRegister(payload: PendingRegisterPayload) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PENDING_REGISTER_KEY, JSON.stringify(payload));
}

export function readPendingRegister(email?: string | null): PendingRegisterPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_REGISTER_KEY);
    if (!raw) return null;
    const payload = JSON.parse(raw) as PendingRegisterPayload;
    if (email && payload.email && payload.email.toLowerCase() !== email.toLowerCase()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function clearPendingRegister() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PENDING_REGISTER_KEY);
}

export async function saveArtistFormConfig(config: ArtistFormConfig) {
  const next = mergeFormConfig(config);
  if (isDemoMode()) {
    window.localStorage.setItem(DEMO_KEY, JSON.stringify(next));
    return { error: null as string | null };
  }
  const { data: userData } = await supabase.auth.getUser();
  const { error } = await supabase.from("artist_form_config").upsert({
    id: CONFIG_ID,
    config: next,
    updated_at: new Date().toISOString(),
    updated_by: userData.user?.id ?? null,
  });
  return { error: error?.message ?? null };
}
