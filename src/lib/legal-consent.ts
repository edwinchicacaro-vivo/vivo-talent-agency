import { legalConfig } from "@/config/legal";
import type { ArtistProfile } from "@/lib/types";

export const LEGAL_POLICY_VERSION = legalConfig.POLICY_VERSION;

export type LegalConsentRecord = {
  terms_accepted_at: string;
  privacy_accepted_at: string;
  sensitive_data_accepted_at: string;
  legal_policy_version: string;
  guardian_authorized_at?: string | null;
};

export function consentNow(guardianAuthorized = false): LegalConsentRecord {
  const now = new Date().toISOString();
  return {
    terms_accepted_at: now,
    privacy_accepted_at: now,
    sensitive_data_accepted_at: now,
    legal_policy_version: LEGAL_POLICY_VERSION,
    guardian_authorized_at: guardianAuthorized ? now : null,
  };
}

export function consentFromUnknown(value: unknown): LegalConsentRecord | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const terms = typeof row.terms_accepted_at === "string" ? row.terms_accepted_at : null;
  const privacy = typeof row.privacy_accepted_at === "string" ? row.privacy_accepted_at : null;
  const sensitive = typeof row.sensitive_data_accepted_at === "string" ? row.sensitive_data_accepted_at : null;
  const version = typeof row.legal_policy_version === "string" ? row.legal_policy_version : null;
  if (!terms || !privacy || !sensitive || !version) return null;
  return {
    terms_accepted_at: terms,
    privacy_accepted_at: privacy,
    sensitive_data_accepted_at: sensitive,
    legal_policy_version: version,
    guardian_authorized_at: typeof row.guardian_authorized_at === "string" ? row.guardian_authorized_at : null,
  };
}

export function profileHasCurrentConsent(profile: Pick<ArtistProfile, "terms_accepted_at" | "privacy_accepted_at" | "sensitive_data_accepted_at" | "legal_policy_version">) {
  return Boolean(
    profile.terms_accepted_at &&
      profile.privacy_accepted_at &&
      profile.sensitive_data_accepted_at &&
      profile.legal_policy_version === LEGAL_POLICY_VERSION,
  );
}

export function isMinorBirthDate(birthDate: string | null | undefined) {
  if (!birthDate) return false;
  const iso = birthDate.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const born = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(born.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - born.getFullYear();
  const monthDiff = today.getMonth() - born.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < born.getDate())) age -= 1;
  return age < 18;
}

export function consentMetadata(consent: LegalConsentRecord) {
  return {
    legal_consent: consent,
    terms_accepted_at: consent.terms_accepted_at,
    privacy_accepted_at: consent.privacy_accepted_at,
    sensitive_data_accepted_at: consent.sensitive_data_accepted_at,
    legal_policy_version: consent.legal_policy_version,
    guardian_authorized_at: consent.guardian_authorized_at ?? null,
  };
}
