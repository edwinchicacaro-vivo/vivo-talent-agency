import { findCountryByDial } from "@/lib/countries";
import type {
  ArtistProfile,
  AwardItem,
  EducationItem,
  ExperienceItem,
  LanguageLevel,
} from "@/lib/types";
import { isDemoMode } from "@/lib/demo";
import { readDemoCustomFields } from "@/lib/artist-form-store";

export function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item ?? "").trim()).filter(Boolean);
}

export function asLanguageLevels(value: unknown): LanguageLevel[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      return {
        language: String(row.language ?? "").trim(),
        level: String(row.level ?? "").trim(),
      };
    })
    .filter((item): item is LanguageLevel => Boolean(item && (item.language || item.level)));
}

export function asExperience(value: unknown): ExperienceItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      return {
        company: String(row.company ?? "").trim(),
        role: String(row.role ?? "").trim(),
        place: String(row.place ?? "").trim(),
        year: String(row.year ?? "").trim(),
      };
    })
    .filter((item): item is ExperienceItem => Boolean(item && (item.company || item.role || item.place || item.year)));
}

export function asEducation(value: unknown): EducationItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      return {
        institution: String(row.institution ?? "").trim(),
        study: String(row.study ?? "").trim(),
        year: String(row.year ?? "").trim(),
      };
    })
    .filter((item): item is EducationItem => Boolean(item && (item.institution || item.study || item.year)));
}

export function asAwards(value: unknown): AwardItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      return {
        name: String(row.name ?? "").trim(),
        year: String(row.year ?? "").trim(),
      };
    })
    .filter((item): item is AwardItem => Boolean(item && (item.name || item.year)));
}

export function normalizeProfile(profile: ArtistProfile): ArtistProfile {
  const languages = asLanguageLevels(profile.language_levels);
  const legacyLanguages = asStringList(profile.languages);
  const split = splitFullName(profile.full_name);
  return {
    ...profile,
    first_name: profile.first_name || split.first,
    last_name: profile.last_name || split.last,
    phone: profile.phone || profile.phone_whatsapp || "",
    whatsapp: profile.whatsapp || profile.phone_whatsapp || "",
    dance_styles: asStringList(profile.dance_styles),
    singing_styles: asStringList(profile.singing_styles),
    instruments: asStringList(profile.instruments),
    circus_skills: asStringList(profile.circus_skills),
    other_skills: asStringList(profile.other_skills),
    singer_types: asStringList(profile.singer_types),
    music_genres: asStringList(profile.music_genres),
    technical_areas: asStringList(profile.technical_areas),
    plays_instrument: Boolean(profile.plays_instrument),
    also_dances: Boolean(profile.also_dances),
    language_levels: languages.length > 0 ? languages : legacyLanguages.map((language) => ({ language, level: "" })),
    experience: asExperience(profile.experience),
    education: asEducation(profile.education),
    awards: asAwards(profile.awards),
    videos: asStringList(profile.videos),
    photos: profile.photos ?? [],
    weight_kg: profile.weight_kg == null || profile.weight_kg === "" ? null : Number(profile.weight_kg),
    custom_fields:
      isDemoMode() && typeof window !== "undefined"
        ? { ...(profile.custom_fields ?? {}), ...readDemoCustomFields(profile.id) }
        : profile.custom_fields && typeof profile.custom_fields === "object"
          ? profile.custom_fields
          : {},
  };
}

export function profilePayload(profile: ArtistProfile) {
  const languageLevels = asLanguageLevels(profile.language_levels);
  const phone = profile.phone?.trim() || null;
  const whatsapp = profile.whatsapp?.trim() || null;
  return {
    first_name: profile.first_name?.trim() || null,
    last_name: profile.last_name?.trim() || null,
    full_name: [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim() || profile.full_name,
    artistic_name: profile.artistic_name,
    phone,
    whatsapp,
    phone_whatsapp: whatsapp || phone,
    nationality: profile.nationality,
    birth_date: isoDateOrNull(profile.birth_date),
    gender: profile.gender || null,
    document_type: profile.document_type || null,
    document_number: profile.document_number?.trim() || null,
    main_category: profile.main_category,
    years_experience: profile.years_experience,
    address_city: profile.address_city,
    address_country: profile.address_country,
    availability_date: isoDateOrNull(profile.availability_date),
    availability_notes: profile.availability_notes?.trim() || null,
    ethnicity: profile.ethnicity || null,
    hair_color: profile.hair_color?.trim() || null,
    eye_color: profile.eye_color?.trim() || null,
    bio: profile.bio?.trim() || null,
    height_cm: profile.height_cm || null,
    weight_kg: profile.weight_kg == null || profile.weight_kg === "" ? null : Number(profile.weight_kg),
    shirt_size: profile.shirt_size || null,
    pants_size: profile.pants_size?.trim() || null,
    shoe_size: profile.shoe_size?.trim() || null,
    dance_styles: asStringList(profile.dance_styles),
    singing_styles: asStringList(profile.singing_styles),
    instruments: asStringList(profile.instruments),
    circus_skills: asStringList(profile.circus_skills),
    other_skills: asStringList(profile.other_skills),
    singer_types: asStringList(profile.singer_types),
    music_genres: asStringList(profile.music_genres),
    technical_areas: asStringList(profile.technical_areas),
    plays_instrument: Boolean(profile.plays_instrument),
    also_dances: Boolean(profile.also_dances),
    main_photo: profile.main_photo || profile.photos?.[0] || null,
    language_levels: languageLevels,
    languages: languageLevels.map((item) => item.language).filter(Boolean),
    experience: asExperience(profile.experience),
    education: asEducation(profile.education),
    awards: asAwards(profile.awards),
    instagram: profile.instagram?.trim() || null,
    tiktok: profile.tiktok?.trim() || null,
    youtube: profile.youtube?.trim() || null,
    facebook: profile.facebook?.trim() || null,
    website: profile.website?.trim() || null,
    photos: profile.photos,
    videos: asStringList(profile.videos),
    cv_url: profile.cv_url,
    custom_fields: profile.custom_fields && typeof profile.custom_fields === "object" ? profile.custom_fields : {},
  };
}

export function specialtyValues(profile: ArtistProfile) {
  const category = profile.main_category;
  if (category === "bailarines") return asStringList(profile.dance_styles);
  if (category === "cantantes") {
    return [
      ...asStringList(profile.singer_types),
      ...asStringList(profile.singing_styles),
      ...(profile.plays_instrument ? asStringList(profile.instruments) : []),
      ...(profile.also_dances ? asStringList(profile.dance_styles) : []),
    ];
  }
  if (category === "musicos") return [...asStringList(profile.instruments), ...asStringList(profile.music_genres)];
  if (category === "acrobatas") return asStringList(profile.circus_skills);
  if (category === "tecnicos") return asStringList(profile.technical_areas);
  if (category === "otro") return asStringList(profile.other_skills);
  return [
    ...asStringList(profile.dance_styles),
    ...asStringList(profile.singing_styles),
    ...asStringList(profile.instruments),
    ...asStringList(profile.circus_skills),
    ...asStringList(profile.other_skills),
    ...asStringList(profile.technical_areas),
  ];
}

export function specialtyLabels(profile: ArtistProfile) {
  const singer = asStringList(profile.singer_types).map((value) => {
    if (value === "concierto") return "Cantante para concierto";
    if (value === "teatro_musical") return "Cantante de teatro musical (canto y baile)";
    if (value === "con_instrumento") return "Cantante con instrumento";
    return value;
  });
  return specialtyValues(profile).map((value) => {
    const index = asStringList(profile.singer_types).indexOf(value);
    return index >= 0 ? singer[index] : value;
  });
}

function splitFullName(fullName: string | null | undefined) {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] ?? "", last: parts.slice(1).join(" ") };
}

export function orderedPhotos(profile: ArtistProfile) {
  const photos = profile.photos ?? [];
  if (!profile.main_photo || !photos.includes(profile.main_photo)) return photos;
  return [profile.main_photo, ...photos.filter((item) => item !== profile.main_photo)];
}

export function languageValues(profile: ArtistProfile) {
  const levels = asLanguageLevels(profile.language_levels);
  if (levels.length > 0) return levels.map((item) => item.language).filter(Boolean);
  return asStringList(profile.languages);
}

export function formatFileSize(bytes: number | null | undefined) {
  if (bytes == null || Number.isNaN(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileLabel(path: string | null | undefined) {
  if (!path) return "";
  const clean = path.split("?")[0] ?? path;
  const parts = clean.split("/");
  return parts[parts.length - 1] || clean;
}

function isoDateOrNull(value: string | null | undefined) {
  if (!value) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10)) ? value.slice(0, 10) : null;
}

export function isoToDisplayDate(value: string | null | undefined) {
  if (!value) return "";
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export function displayDateToIso(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return trimmed;
  const day = match[1].padStart(2, "0");
  const month = match[2].padStart(2, "0");
  return `${match[3]}-${month}-${day}`;
}

export function formatPhone(value: string | null | undefined) {
  if (!value) return "";
  const country = findCountryByDial(value);
  if (!country) return value;
  const national = value.slice(country.dial.length + 1);
  return national ? `+${country.dial} ${national}` : value;
}

export function foldSearch(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function artistSearchText(profile: ArtistProfile) {
  return foldSearch(
    [
      profile.first_name,
      profile.last_name,
      profile.full_name,
      profile.artistic_name,
      profile.email,
      profile.phone,
      profile.whatsapp,
      profile.phone_whatsapp,
    ]
      .filter(Boolean)
      .join(" "),
  );
}

export function optionLabel(
  options: readonly { value: string; es: string; en: string }[],
  value: string | null | undefined,
  lang: "es" | "en" = "es",
) {
  const found = options.find((item) => item.value === value);
  if (!found) return value || "—";
  return lang === "en" ? found.en : found.es;
}
