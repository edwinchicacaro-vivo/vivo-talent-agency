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

export const GENDER_OPTIONS = [
  { value: "femenino", es: "Femenino", en: "Female" },
  { value: "masculino", es: "Masculino", en: "Male" },
] as const;

export const ETHNICITY_OPTIONS = [
  { value: "latino_hispano", es: "Latino/Hispano", en: "Latino/Hispanic" },
  { value: "afrodescendiente", es: "Afrodescendiente", en: "Afro-descendant" },
  { value: "blanco_caucasico", es: "Blanco/Caucásico", en: "White/Caucasian" },
  { value: "asiatico", es: "Asiático", en: "Asian" },
  { value: "indigena", es: "Indígena", en: "Indigenous" },
  { value: "mestizo", es: "Mestizo", en: "Mestizo" },
  { value: "otro", es: "Otro", en: "Other" },
  { value: "prefiero_no_decir", es: "Prefiero no decir", en: "Prefer not to say" },
] as const;

export const SINGER_TYPES = [
  { value: "concierto", es: "Cantante para concierto", en: "Concert singer" },
  { value: "teatro_musical", es: "Cantante de teatro musical (canto y baile)", en: "Musical theatre singer (singing and dance)" },
  { value: "con_instrumento", es: "Cantante con instrumento", en: "Singer with an instrument" },
] as const;

export const VOICE_TYPES = ["Soprano", "Mezzosoprano", "Contralto", "Tenor", "Barítono", "Bajo"] as const;

export const SINGING_GENRES = ["Pop", "Rock", "Balada", "Jazz", "Ópera", "Musical", "Folclor", "Otro"] as const;

export const MUSICIAN_INSTRUMENTS = [
  "Piano/Teclado",
  "Guitarra",
  "Bajo",
  "Batería",
  "Percusión",
  "Saxofón",
  "Trompeta",
  "Trombón",
  "Violín",
  "Violonchelo",
  "Flauta",
  "DJ",
  "Otro",
] as const;

export const MUSIC_GENRES = ["Pop", "Rock", "Jazz", "Salsa", "Clásica", "Folclor", "Electrónica", "Otro"] as const;

export const TECHNICAL_AREAS = [
  "Luces/Iluminación",
  "Sonido",
  "Pantallas/Video/LED",
  "Fotografía",
  "Filmación/Edición",
  "Tramoya/Escenario",
  "Stage manager",
  "Vestuario",
  "Maquillaje y peinado",
  "Otro",
] as const;

export const DOCUMENT_TYPE_OPTIONS = [
  { value: "cedula_ciudadania", es: "Cédula de ciudadanía", en: "National ID" },
  { value: "cedula_extranjeria", es: "Cédula de extranjería", en: "Foreigner ID" },
  { value: "pasaporte", es: "Pasaporte", en: "Passport" },
  { value: "otro", es: "Otro", en: "Other" },
] as const;

export const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export const HAIR_COLORS = ["Negro", "Castaño", "Rubio", "Pelirrojo", "Gris", "Blanco", "Otro"] as const;

export const EYE_COLORS = ["Café", "Negro", "Azul", "Verde", "Miel", "Gris", "Otro"] as const;

export const DANCE_STYLES = [
  "Salsa",
  "Tango",
  "Ballet",
  "Contemporáneo",
  "Jazz",
  "Comercial",
] as const;

export const SINGING_STYLES = [
  "Soprano",
  "Mezzosoprano",
  "Contralto",
  "Tenor",
  "Barítono",
  "Bajo",
  "Pop",
  "Rock",
  "Balada",
  "Jazz",
  "Ópera",
  "Musical",
  "Folclor",
  "Otro",
] as const;

export const CIRCUS_SKILLS = [
  "Aéreos",
  "Telas",
  "Aro",
  "Trapecio",
  "Malabares",
  "Contorsión",
  "Zancos",
  "Fuego",
  "Acrobacia de piso",
  "Otro",
] as const;

export const LANGUAGE_LEVELS = [
  { value: "basico", es: "Básico", en: "Basic" },
  { value: "intermedio", es: "Intermedio", en: "Intermediate" },
  { value: "avanzado", es: "Avanzado", en: "Advanced" },
  { value: "nativo", es: "Nativo", en: "Native" },
] as const;

export type LanguageLevel = {
  language: string;
  level: string;
};

export type ExperienceItem = {
  company: string;
  role: string;
  place: string;
  year: string;
};

export type EducationItem = {
  institution: string;
  study: string;
  year: string;
};

export type AwardItem = {
  name: string;
  year: string;
};

export type ArtistProfile = {
  id: string;
  user_id: string | null;
  email?: string | null;
  status: ArtistStatus | string | null;
  full_name: string | null;
  first_name?: string | null;
  last_name?: string | null;
  artistic_name: string | null;
  phone_whatsapp: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  nationality: string | null;
  birth_date?: string | null;
  gender?: string | null;
  document_type?: string | null;
  document_number?: string | null;
  main_category: string | null;
  years_experience: number | null;
  address_city: string | null;
  address_country: string | null;
  availability_date?: string | null;
  availability_notes?: string | null;
  ethnicity?: string | null;
  hair_color?: string | null;
  eye_color?: string | null;
  singer_types?: string[] | null;
  music_genres?: string[] | null;
  technical_areas?: string[] | null;
  plays_instrument?: boolean | null;
  also_dances?: boolean | null;
  main_photo?: string | null;
  height_cm?: number | null;
  weight_kg?: number | string | null;
  shirt_size?: string | null;
  pants_size?: string | null;
  shoe_size?: string | null;
  dance_styles?: string[] | null;
  singing_styles?: string[] | null;
  instruments?: string[] | null;
  circus_skills?: string[] | null;
  other_skills?: string[] | null;
  languages?: string[] | null;
  language_levels?: LanguageLevel[] | null;
  experience?: ExperienceItem[] | null;
  education?: EducationItem[] | null;
  awards?: AwardItem[] | null;
  instagram?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
  facebook?: string | null;
  website?: string | null;
  photos: string[] | null;
  videos: string[] | null;
  cv_url: string | null;
  bio?: string | null;
  custom_fields?: Record<string, string | number | boolean | string[] | null> | null;
  terms_accepted_at?: string | null;
  privacy_accepted_at?: string | null;
  sensitive_data_accepted_at?: string | null;
  legal_policy_version?: string | null;
  guardian_authorized_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type ArtistDocument = {
  id: string;
  artist_id: string | null;
  document_type: string;
  file_name: string | null;
  file_url: string | null;
  file_size?: number | null;
  description?: string | null;
  uploaded_at: string | null;
};

export const OTHER_DOCUMENT_TYPES = [
  { value: "examen_medico", es: "Examen médico", en: "Medical exam" },
  { value: "visa", es: "Visa", en: "Visa" },
  { value: "certificado", es: "Certificado", en: "Certificate" },
  { value: "diploma", es: "Diploma", en: "Diploma" },
  { value: "otro", es: "Otro", en: "Other" },
] as const;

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

export function legalName(profile: Pick<ArtistProfile, "first_name" | "last_name" | "full_name">) {
  const joined = [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim();
  return joined || profile.full_name || "";
}

export function artistDisplayName(profile: Pick<ArtistProfile, "artistic_name" | "first_name" | "last_name" | "full_name" | "email">) {
  return profile.artistic_name || legalName(profile) || profile.email || "Artista sin nombre";
}
