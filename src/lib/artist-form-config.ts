import type { ArtistDocument, ArtistProfile } from "@/lib/types";

export const FORM_SECTIONS = [
  { id: "registro", es: "Registro", en: "Sign up", formTitleEs: "Registro", formTitleEn: "Sign up" },
  { id: "datos_basicos", es: "Datos básicos", en: "Basic details", formTitleEs: "Datos personales", formTitleEn: "Personal details" },
  { id: "sobre_mi", es: "Sobre mí", en: "About me", formTitleEs: "Sobre mí", formTitleEn: "About me" },
  { id: "medidas", es: "Medidas y características físicas", en: "Measurements and physical traits", formTitleEs: "Medidas y características físicas", formTitleEn: "Measurements and physical traits" },
  { id: "especialidades", es: "Especialidades", en: "Specialties", formTitleEs: "Especialidades", formTitleEn: "Specialties" },
  { id: "idiomas", es: "Idiomas", en: "Languages", formTitleEs: "Idiomas", formTitleEn: "Languages" },
  { id: "disponibilidad", es: "Disponibilidad", en: "Availability", formTitleEs: "Disponibilidad", formTitleEn: "Availability" },
  { id: "trayectoria", es: "Trayectoria", en: "Career", formTitleEs: "Trayectoria", formTitleEn: "Career" },
  { id: "redes", es: "Redes sociales", en: "Social media", formTitleEs: "Redes sociales", formTitleEn: "Social media" },
  { id: "fotos_videos", es: "Fotos y videos", en: "Photos and videos", formTitleEs: "Fotos y videos", formTitleEn: "Photos and videos" },
  { id: "documentos", es: "Documentos", en: "Documents", formTitleEs: "Documentos", formTitleEn: "Documents" },
] as const;

export type FormSectionId = (typeof FORM_SECTIONS)[number]["id"];

export const CUSTOM_FIELD_TYPES = [
  { id: "texto_corto", es: "Texto corto", en: "Short text" },
  { id: "texto_largo", es: "Texto largo", en: "Long text" },
  { id: "numero", es: "Número", en: "Number" },
  { id: "fecha", es: "Fecha", en: "Date" },
  { id: "si_no", es: "Sí / No", en: "Yes / No" },
  { id: "lista", es: "Lista de opciones", en: "Option list" },
  { id: "lista_multiple", es: "Lista de opciones (varias)", en: "Option list (multiple)" },
  { id: "archivo", es: "Archivo", en: "File" },
] as const;

export type CustomFieldType = (typeof CUSTOM_FIELD_TYPES)[number]["id"];

export type FieldOption = { value: string; es: string; en: string };

export type FormFieldConfig = {
  id: string;
  section: FormSectionId;
  kind: "builtin" | "custom";
  type: CustomFieldType | "builtin";
  label_es: string;
  label_en: string;
  help_es: string;
  help_en: string;
  visible: boolean;
  required: boolean;
  locked: boolean;
  order: number;
  options: FieldOption[];
  deleted: boolean;
};

export type ArtistFormConfig = {
  version: 1;
  fields: FormFieldConfig[];
};

export type CustomFieldValue = string | number | boolean | string[] | null;
export type CustomFieldAnswers = Record<string, CustomFieldValue>;

export const LOCKED_FIELD_IDS = [
  "first_name",
  "last_name",
  "email",
  "register_email",
  "register_password",
  "register_first_name",
  "register_last_name",
] as const;

const SECTION_IDS = new Set<string>(FORM_SECTIONS.map((item) => item.id));
const CUSTOM_TYPES = new Set<string>(CUSTOM_FIELD_TYPES.map((item) => item.id));

function builtin(
  id: string,
  section: FormSectionId,
  label_es: string,
  label_en: string,
  order: number,
  extras: Partial<FormFieldConfig> = {},
): FormFieldConfig {
  return {
    id,
    section,
    kind: "builtin",
    type: "builtin",
    label_es,
    label_en,
    help_es: "",
    help_en: "",
    visible: true,
    required: false,
    locked: false,
    order,
    options: [],
    deleted: false,
    ...extras,
  };
}

export const DEFAULT_FORM_CONFIG: ArtistFormConfig = {
  version: 1,
  fields: [
    builtin("register_email", "registro", "Correo electrónico", "Email", 0, { locked: true, required: true }),
    builtin("register_password", "registro", "Contraseña", "Password", 1, { locked: true, required: true }),
    builtin("register_first_name", "registro", "Nombres", "First names", 2, { locked: true, required: true }),
    builtin("register_last_name", "registro", "Apellidos", "Last names", 3, { locked: true, required: true }),
    builtin("email", "datos_basicos", "Correo electrónico", "Email", 0, { locked: true, required: true }),
    builtin("first_name", "datos_basicos", "Nombres", "First names", 1, { locked: true, required: true }),
    builtin("last_name", "datos_basicos", "Apellidos", "Last names", 2, { locked: true, required: true }),
    builtin("artistic_name", "datos_basicos", "Nombre artístico", "Stage name", 3),
    builtin("nationality", "datos_basicos", "Nacionalidad", "Nationality", 4),
    builtin("birth_date", "datos_basicos", "Fecha de nacimiento", "Date of birth", 5),
    builtin("gender", "datos_basicos", "Género", "Gender", 6),
    builtin("document_type", "datos_basicos", "Tipo de documento", "Document type", 7),
    builtin("document_number", "datos_basicos", "Número de documento", "Document number", 8),
    builtin("phone", "datos_basicos", "Teléfono", "Phone", 9),
    builtin("whatsapp", "datos_basicos", "WhatsApp", "WhatsApp", 10),
    builtin("address_city", "datos_basicos", "Ciudad de residencia", "City of residence", 11),
    builtin("address_country", "datos_basicos", "País de residencia", "Country of residence", 12),
    builtin("bio", "sobre_mi", "Sobre mí", "About me", 0),
    builtin("height_cm", "medidas", "Estatura (cm)", "Height (cm)", 0),
    builtin("weight_kg", "medidas", "Peso (kg)", "Weight (kg)", 1),
    builtin("shirt_size", "medidas", "Talla de camisa / top", "Shirt / top size", 2),
    builtin("pants_size", "medidas", "Talla de pantalón", "Pants size", 3),
    builtin("shoe_size", "medidas", "Talla de calzado (EU/US)", "Shoe size (EU/US)", 4),
    builtin("hair_color", "medidas", "Color de cabello", "Hair color", 5),
    builtin("eye_color", "medidas", "Color de ojos", "Eye color", 6),
    builtin("ethnicity", "medidas", "Etnia / tono de piel", "Ethnicity / skin tone", 7),
    builtin("main_category", "especialidades", "Categoría principal", "Main category", 0),
    builtin("specialties", "especialidades", "Especialidades", "Specialties", 1),
    builtin("language_levels", "idiomas", "Idiomas", "Languages", 0),
    builtin("availability_date", "disponibilidad", "Fecha de disponibilidad", "Available from", 0),
    builtin("availability_notes", "disponibilidad", "Observaciones sobre la disponibilidad", "Availability notes", 1),
    builtin("years_experience", "trayectoria", "Años de experiencia", "Years of experience", 0),
    builtin("cv_url", "trayectoria", "Hoja de vida (PDF)", "CV (PDF)", 1),
    builtin("instagram", "redes", "Instagram", "Instagram", 0),
    builtin("tiktok", "redes", "TikTok", "TikTok", 1),
    builtin("youtube", "redes", "YouTube", "YouTube", 2),
    builtin("facebook", "redes", "Facebook", "Facebook", 3),
    builtin("website", "redes", "Sitio web", "Website", 4),
    builtin("videos", "fotos_videos", "Videos (hasta 10 enlaces)", "Videos (up to 10 links)", 0),
    builtin("photos", "fotos_videos", "Agregar fotos", "Add photos", 1),
    builtin("documents", "documentos", "Documentos", "Documents", 0),
  ],
};

export function isLockedField(id: string) {
  return (LOCKED_FIELD_IDS as readonly string[]).includes(id);
}

export function sectionMeta(id: FormSectionId) {
  return FORM_SECTIONS.find((item) => item.id === id) ?? FORM_SECTIONS[0];
}

export function fieldLabel(field: FormFieldConfig, tr: (es: string, en: string) => string) {
  return tr(field.label_es, field.label_en || field.label_es);
}

export function fieldHelp(field: FormFieldConfig, tr: (es: string, en: string) => string) {
  const help = tr(field.help_es, field.help_en || field.help_es);
  return help.trim() ? help : "";
}

function asSection(value: unknown, fallback: FormSectionId): FormSectionId {
  return typeof value === "string" && SECTION_IDS.has(value) ? (value as FormSectionId) : fallback;
}

function asCustomType(value: unknown): CustomFieldType {
  return typeof value === "string" && CUSTOM_TYPES.has(value) ? (value as CustomFieldType) : "texto_corto";
}

function asOptions(value: unknown): FieldOption[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => {
      if (typeof item === "string") {
        const text = item.trim();
        return text ? { value: text, es: text, en: text } : null;
      }
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const es = String(row.es ?? row.label ?? row.value ?? "").trim();
      const en = String(row.en ?? es).trim();
      const optionValue = String(row.value ?? es).trim() || `opcion_${index + 1}`;
      if (!es && !optionValue) return null;
      return { value: optionValue, es: es || optionValue, en: en || es || optionValue };
    })
    .filter((item): item is FieldOption => Boolean(item));
}

function sanitizeField(raw: unknown, fallback?: FormFieldConfig): FormFieldConfig | null {
  if (!raw || typeof raw !== "object") return fallback ?? null;
  const row = raw as Record<string, unknown>;
  const id = String(row.id ?? fallback?.id ?? "").trim();
  if (!id) return null;
  const kind = row.kind === "custom" || fallback?.kind === "custom" || id.startsWith("custom_") ? "custom" : "builtin";
  const locked = isLockedField(id);
  const visible = locked ? true : row.visible !== false;
  const required = locked ? true : Boolean(row.required);
  return {
    id,
    section: asSection(row.section, fallback?.section ?? "datos_basicos"),
    kind,
    type: kind === "custom" ? asCustomType(row.type ?? fallback?.type) : "builtin",
    label_es: String(row.label_es ?? fallback?.label_es ?? id).trim() || fallback?.label_es || id,
    label_en: String(row.label_en ?? fallback?.label_en ?? row.label_es ?? id).trim() || fallback?.label_en || id,
    help_es: String(row.help_es ?? fallback?.help_es ?? ""),
    help_en: String(row.help_en ?? fallback?.help_en ?? ""),
    visible,
    required,
    locked,
    order: Number.isFinite(Number(row.order)) ? Number(row.order) : (fallback?.order ?? 0),
    options: kind === "custom" ? asOptions(row.options ?? fallback?.options) : [],
    deleted: kind === "custom" ? Boolean(row.deleted) : false,
  };
}

export function mergeFormConfig(stored: unknown): ArtistFormConfig {
  const incoming = stored && typeof stored === "object" ? (stored as { fields?: unknown }).fields : null;
  const storedFields = Array.isArray(incoming) ? incoming : [];
  const byId = new Map<string, unknown>();
  for (const item of storedFields) {
    if (item && typeof item === "object" && "id" in item) byId.set(String((item as { id: unknown }).id), item);
  }
  const merged: FormFieldConfig[] = DEFAULT_FORM_CONFIG.fields.map((field) => sanitizeField(byId.get(field.id), field) ?? field);
  for (const item of storedFields) {
    const next = sanitizeField(item);
    if (!next || next.kind !== "custom") continue;
    if (merged.some((field) => field.id === next.id)) continue;
    merged.push(next);
  }
  return { version: 1, fields: merged };
}

export function fieldsInSection(config: ArtistFormConfig, section: FormSectionId, opts?: { includeHidden?: boolean; includeDeleted?: boolean }) {
  return config.fields
    .filter((field) => field.section === section)
    .filter((field) => (opts?.includeDeleted ? true : !field.deleted))
    .filter((field) => (opts?.includeHidden ? true : field.visible && !field.deleted))
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

export function fieldById(config: ArtistFormConfig, id: string) {
  return config.fields.find((field) => field.id === id) ?? DEFAULT_FORM_CONFIG.fields.find((field) => field.id === id) ?? null;
}

export function isFieldVisible(config: ArtistFormConfig, id: string) {
  const field = fieldById(config, id);
  if (!field) return true;
  if (field.locked) return true;
  return field.visible && !field.deleted;
}

export function isFieldRequired(config: ArtistFormConfig, id: string) {
  const field = fieldById(config, id);
  if (!field) return isLockedField(id);
  if (field.locked) return true;
  return field.required && field.visible && !field.deleted;
}

export function asCustomAnswers(value: unknown): CustomFieldAnswers {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const next: CustomFieldAnswers = {};
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (typeof item === "string" || typeof item === "number" || typeof item === "boolean" || item == null) {
      next[key] = item as CustomFieldValue;
    } else if (Array.isArray(item)) {
      next[key] = item.map((entry) => String(entry ?? "")).filter(Boolean);
    }
  }
  return next;
}

export function customAnswerEmpty(value: CustomFieldValue | undefined) {
  if (value == null) return true;
  if (typeof value === "boolean") return false;
  if (typeof value === "number") return Number.isNaN(value);
  if (Array.isArray(value)) return value.length === 0;
  return String(value).trim() === "";
}

function builtinValueEmpty(profile: ArtistProfile, documents: ArtistDocument[], id: string) {
  if (id === "email") return !profile.email?.trim();
  if (id === "photos") return (profile.photos ?? []).length === 0;
  if (id === "videos") return (profile.videos ?? []).filter(Boolean).length === 0;
  if (id === "documents") return documents.length === 0 && !profile.cv_url;
  if (id === "cv_url") return !profile.cv_url;
  if (id === "language_levels") return (profile.language_levels ?? []).every((item) => !item.language.trim());
  if (id === "specialties") {
    return ![
      ...(profile.dance_styles ?? []),
      ...(profile.singing_styles ?? []),
      ...(profile.instruments ?? []),
      ...(profile.circus_skills ?? []),
      ...(profile.other_skills ?? []),
      ...(profile.singer_types ?? []),
      ...(profile.music_genres ?? []),
      ...(profile.technical_areas ?? []),
    ].some(Boolean);
  }
  const value = profile[id as keyof ArtistProfile];
  if (value == null) return true;
  if (typeof value === "number") return Number.isNaN(value);
  if (typeof value === "boolean") return false;
  if (Array.isArray(value)) return value.length === 0;
  return String(value).trim() === "";
}

export function missingRequiredFields(
  config: ArtistFormConfig,
  profile: ArtistProfile,
  documents: ArtistDocument[],
  tr: (es: string, en: string) => string,
) {
  const answers = asCustomAnswers(profile.custom_fields);
  const missing: string[] = [];
  for (const field of config.fields) {
    if (!isFieldRequired(config, field.id) || field.id === "email" || field.section === "registro") continue;
    if (field.kind === "custom") {
      if (customAnswerEmpty(answers[field.id])) missing.push(fieldLabel(field, tr));
      continue;
    }
    if (builtinValueEmpty(profile, documents, field.id)) missing.push(fieldLabel(field, tr));
  }
  if (isFieldRequired(config, "first_name") && !profile.first_name?.trim()) {
    if (!missing.includes(fieldLabel(fieldById(config, "first_name")!, tr))) missing.unshift(fieldLabel(fieldById(config, "first_name")!, tr));
  }
  if (isFieldRequired(config, "last_name") && !profile.last_name?.trim()) {
    const label = fieldLabel(fieldById(config, "last_name")!, tr);
    if (!missing.includes(label)) missing.unshift(label);
  }
  return missing;
}

export function newCustomFieldId() {
  return `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function nextOrder(config: ArtistFormConfig, section: FormSectionId) {
  const current = config.fields.filter((field) => field.section === section && !field.deleted);
  return current.reduce((max, field) => Math.max(max, field.order), -1) + 1;
}

export function moveField(config: ArtistFormConfig, fieldId: string, direction: -1 | 1): ArtistFormConfig {
  const field = config.fields.find((item) => item.id === fieldId);
  if (!field) return config;
  const siblings = fieldsInSection(config, field.section, { includeHidden: true });
  const index = siblings.findIndex((item) => item.id === fieldId);
  const swap = siblings[index + direction];
  if (!swap) return config;
  return {
    ...config,
    fields: config.fields.map((item) => {
      if (item.id === field.id) return { ...item, order: swap.order };
      if (item.id === swap.id) return { ...item, order: field.order };
      return item;
    }),
  };
}

export function formatCustomValue(
  field: FormFieldConfig,
  value: CustomFieldValue | undefined,
  tr: (es: string, en: string) => string,
) {
  if (customAnswerEmpty(value) && typeof value !== "boolean") return "";
  if (field.type === "si_no") return value ? tr("Sí", "Yes") : tr("No", "No");
  if (field.type === "lista") {
    const found = field.options.find((item) => item.value === value);
    return found ? tr(found.es, found.en) : String(value ?? "");
  }
  if (field.type === "lista_multiple" && Array.isArray(value)) {
    return value
      .map((entry) => {
        const found = field.options.find((item) => item.value === entry);
        return found ? tr(found.es, found.en) : entry;
      })
      .join(", ");
  }
  if (Array.isArray(value)) return value.join(", ");
  return String(value ?? "");
}

export function builtinDisplayValue(profile: ArtistProfile, id: string) {
  const value = profile[id as keyof ArtistProfile];
  if (value == null || value === "") return "";
  if (Array.isArray(value)) return value.map((item) => (typeof item === "string" ? item : JSON.stringify(item))).join(", ");
  if (typeof value === "boolean") return value ? "Sí" : "No";
  return String(value);
}
