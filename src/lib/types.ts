export const ARTIST_STATUSES = [
  "nuevo",
  "en_revision",
  "aprobado",
  "en_proceso_contrato",
  "en_contrato",
  "inactivo",
] as const;

export type ArtistStatus = (typeof ARTIST_STATUSES)[number];

export const ARTIST_STATUS_LABELS: Record<ArtistStatus, string> = {
  nuevo: "Nuevo",
  en_revision: "En revisión",
  aprobado: "Aprobado",
  en_proceso_contrato: "En proceso de contrato",
  en_contrato: "En contrato",
  inactivo: "Inactivo",
};

export const ARTIST_CATEGORIES = [
  { value: "bailarines", label: "Bailarines" },
  { value: "musicos", label: "Músicos" },
  { value: "cantantes", label: "Cantantes" },
  { value: "acrobatas", label: "Acróbatas" },
  { value: "tecnicos", label: "Técnicos" },
  { value: "otro", label: "Otro" },
] as const;

export type ArtistProfile = {
  id: string;
  user_id: string | null;
  email?: string | null;
  status: ArtistStatus | string | null;
  full_name: string | null;
  artistic_name: string | null;
  phone_whatsapp: string | null;
  nationality: string | null;
  main_category: string | null;
  years_experience: number | null;
  address_city: string | null;
  address_country: string | null;
  photos: string[] | null;
  videos: string[] | null;
  cv_url: string | null;
  bio?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type ArtistDocument = {
  id: string;
  artist_id: string | null;
  document_type: string;
  file_name: string | null;
  file_url: string | null;
  uploaded_at: string | null;
};

export type AdminNote = {
  id: string;
  artist_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
};

export type Contract = {
  id: string;
  artist_id: string;
  contract_type: string;
  start_date: string | null;
  end_date: string | null;
  place: string | null;
  notes: string | null;
  alert_days: number;
  created_at?: string;
  updated_at?: string;
};

export type Offer = {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  place: string | null;
  deadline: string | null;
  image_url: string | null;
  category_filter: string | null;
  contract_start_date?: string | null;
  contract_end_date?: string | null;
  salary?: string | null;
  created_by: string | null;
  created_at: string;
};

export function formatDateEs(value: string | null | undefined) {
  if (!value) return null;
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export type OfferInterest = {
  id: string;
  offer_id: string;
  artist_id: string;
  created_at: string;
};

export function categoryLabel(value: string | null | undefined) {
  return ARTIST_CATEGORIES.find((item) => item.value === value)?.label ?? value ?? "—";
}

export function statusLabel(value: string | null | undefined) {
  if (!value) return "—";
  return ARTIST_STATUS_LABELS[value as ArtistStatus] ?? value;
}

export function artistDisplayName(profile: Pick<ArtistProfile, "artistic_name" | "full_name" | "email">) {
  return profile.artistic_name || profile.full_name || profile.email || "Artista sin nombre";
}
