"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { PhotoGallery } from "@/components/artist/PhotoGallery";
import { fileLabel, formatPhone, optionLabel, specialtyLabels } from "@/lib/artist-ficha";
import {
  DOCUMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  LANGUAGE_LEVELS,
  ETHNICITY_OPTIONS,
  artistDisplayName,
  legalName,
  categoryLabel,
  formatDateEs,
  statusLabel,
  type ArtistDocument,
  type ArtistProfile,
} from "@/lib/types";

type ViewTab = "detalles" | "hoja";

export function ProfileView({
  profile,
  photos,
  documents,
  cvHref,
  onOpenCv,
  onEdit,
  editLabel = "Editar perfil",
  tr = (es) => es,
  detailsFooter,
  groupBlock,
}: {
  profile: ArtistProfile;
  photos: string[];
  documents: ArtistDocument[];
  cvHref?: string | null;
  onOpenCv?: () => void;
  onEdit?: () => void;
  editLabel?: string;
  tr?: (es: string, en: string) => string;
  detailsFooter?: React.ReactNode;
  groupBlock?: React.ReactNode;
}) {
  const [tab, setTab] = useState<ViewTab>("detalles");
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    if (lightbox == null) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setLightbox(null);
    }
    void onKey;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);
  const mainPhoto = photos[0] || null;
  const gallery = photos.slice(1);
  const specialties = specialtyLabels(profile);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="profile-title font-display text-4xl sm:text-5xl">{legalName(profile) || artistDisplayName(profile)}</h1>
          {profile.artistic_name ? (
            <p className="mt-2 font-display text-xl italic text-foreground/80">
              {tr("Nombre artístico", "Stage name")}: {profile.artistic_name}
            </p>
          ) : null}
          <p className="mt-2 text-sm text-muted-foreground">
            {[categoryLabel(profile.main_category), specialties.slice(0, 3).join(", ")].filter((item) => item && item !== "—").join(" · ")}
          </p>
        </div>
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 border border-primary px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] text-primary"
          >
            <Pencil className="size-4" strokeWidth={1.5} />
            {editLabel}
          </button>
        ) : null}
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <TabButton active={tab === "detalles"} onClick={() => setTab("detalles")}>
          {tr("Detalles", "Details")}
        </TabButton>
        <TabButton active={tab === "hoja"} onClick={() => setTab("hoja")}>
          {tr("Hoja de vida", "Résumé")}
        </TabButton>
      </div>

      {groupBlock ? <div className="mb-8">{groupBlock}</div> : null}

      <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <button type="button" className="block w-full" onClick={() => mainPhoto && setLightbox(0)} disabled={!mainPhoto}>
            {mainPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mainPhoto} alt="" className="aspect-[3/4] w-full object-cover" />
            ) : (
              <Silhouette label={tr("Sin foto", "No photo")} />
            )}
          </button>
          <div>
            <p className="mb-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">{tr("Fotos", "Photos")}</p>
            {gallery.length === 0 ? (
              <p className="text-sm text-muted-foreground">{tr("No hay más fotos.", "No more photos.")}</p>
            ) : (
              <div className="space-y-3">
                {gallery.map((url, galleryIndex) => (
                  <button key={url} type="button" className="block w-full" onClick={() => setLightbox(galleryIndex + 1)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-36 w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        <div className="space-y-5">
          {tab === "detalles" ? (
            <>
              <Block title={tr("Disciplina", "Discipline")}>
                <Row label={tr("Categoría", "Category")} value={categoryLabel(profile.main_category)} />
                <Row label={tr("Especialidades", "Specialties")} value={specialties.join(", ")} />
                <Row label={tr("Estado", "Status")} value={statusLabel(profile.status)} />
                <Row label={tr("Fecha de disponibilidad", "Available from")} value={formatDateEs(profile.availability_date)} />
                <Row label={tr("Observaciones sobre la disponibilidad", "Availability notes")} value={profile.availability_notes} />
              </Block>
              <Block title={tr("Datos personales", "Personal details")}>
                <Row label={tr("Nombres", "First names")} value={profile.first_name} />
                <Row label={tr("Apellidos", "Last names")} value={profile.last_name} />
                <Row label={tr("Nombre completo", "Full name")} value={legalName(profile)} />
                <Row label={tr("Nombre artístico", "Stage name")} value={profile.artistic_name} />
                <Row label={tr("Nacionalidad", "Nationality")} value={profile.nationality} />
                <Row label={tr("Fecha de nacimiento", "Date of birth")} value={formatDateEs(profile.birth_date)} />
                <Row label={tr("Género", "Gender")} value={optionLabel(GENDER_OPTIONS, profile.gender)} />
                <Row label={tr("Tipo de documento", "Document type")} value={optionLabel(DOCUMENT_TYPE_OPTIONS, profile.document_type)} />
                <Row label={tr("Número de documento", "Document number")} value={profile.document_number} />
                <Row label={tr("Teléfono", "Phone")} value={formatPhone(profile.phone || profile.phone_whatsapp)} />
                <Row label="WhatsApp" value={formatPhone(profile.whatsapp || profile.phone_whatsapp)} />
              </Block>
              <Block title={tr("Residencia", "Residence")}>
                <Row label={tr("Ciudad de residencia", "City of residence")} value={profile.address_city} />
                <Row label={tr("País de residencia", "Country of residence")} value={profile.address_country} />
              </Block>
              <Block title={tr("Medidas y características físicas", "Measurements and physical traits")}>
                <Row label={tr("Estatura", "Height")} value={profile.height_cm ? `${profile.height_cm} cm` : null} />
                <Row label={tr("Peso", "Weight")} value={profile.weight_kg ? `${profile.weight_kg} kg` : null} />
                <Row label={tr("Talla de camisa / top", "Shirt / top size")} value={profile.shirt_size} />
                <Row label={tr("Talla de pantalón", "Pants size")} value={profile.pants_size} />
                <Row label={tr("Talla de calzado", "Shoe size")} value={profile.shoe_size} />
                <Row label={tr("Color de cabello", "Hair color")} value={profile.hair_color} />
                <Row label={tr("Color de ojos", "Eye color")} value={profile.eye_color} />
                <Row label={tr("Etnia / tono de piel", "Ethnicity / skin tone")} value={optionLabel(ETHNICITY_OPTIONS, profile.ethnicity)} />
              </Block>
              <Block title={tr("Idiomas", "Languages")}>
                {(profile.language_levels ?? []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">—</p>
                ) : (
                  (profile.language_levels ?? []).map((item) => (
                    <Row key={`${item.language}-${item.level}`} label={item.language || "—"} value={optionLabel(LANGUAGE_LEVELS, item.level)} />
                  ))
                )}
              </Block>
              <Block title={tr("Sobre mí", "About me")}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{profile.bio || "—"}</p>
              </Block>
              <Block title={tr("Redes sociales", "Social media")}>
                <Row label="Instagram" value={profile.instagram} />
                <Row label="TikTok" value={profile.tiktok} />
                <Row label="YouTube" value={profile.youtube} />
                <Row label="Facebook" value={profile.facebook} />
                <Row label={tr("Sitio web", "Website")} value={profile.website} />
              </Block>
              <Block title={tr("Videos", "Videos")}>
                {(profile.videos ?? []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">{tr("Sin videos.", "No videos.")}</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {(profile.videos ?? []).map((url) => (
                      <VideoCard key={url} url={url} />
                    ))}
                  </div>
                )}
              </Block>
            </>
          ) : (
            <>
              <Block title={tr("Trayectoria", "Career")}>
                <Row label={tr("Años de experiencia", "Years of experience")} value={profile.years_experience?.toString()} />
              </Block>
              <Block title={tr("Hoja de vida", "CV")}>
                {profile.cv_url ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <span>{fileLabel(profile.cv_url)}</span>
                      {cvHref ? (
                        <a href={cvHref} download className="underline decoration-primary underline-offset-4">
                          {tr("Descargar", "Download")}
                        </a>
                      ) : (
                        <button type="button" className="underline decoration-primary underline-offset-4" onClick={onOpenCv}>
                          {tr("Ver", "View")}
                        </button>
                      )}
                    </div>
                    {cvHref ? (
                      <>
                        <iframe title={tr("Hoja de vida", "CV")} src={cvHref} className="hidden h-[80vh] w-full border border-border bg-white md:block" />
                        <p className="text-sm text-muted-foreground md:hidden">
                          {tr("Este navegador no muestra el PDF aquí.", "This browser does not show the PDF here.")}{" "}
                          <a href={cvHref} download className="underline decoration-primary underline-offset-4">
                            {tr("Descargar CV", "Download CV")}
                          </a>
                        </p>
                      </>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{tr("Todavía no hay CV.", "No CV yet.")}</p>
                )}
                {documents.length > 0 ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {documents.length} {tr("documento(s) adicional(es) en el expediente.", "additional document(s) on file.")}
                  </p>
                ) : null}
              </Block>
            </>
          )}
        </div>
      </div>

      {tab === "detalles" ? detailsFooter : null}

      {lightbox != null ? <PhotoGallery photos={photos} startIndex={lightbox} onClose={() => setLightbox(null)} /> : null}
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] ${
        active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-border bg-stage p-5">
      <h2 className="mb-4 font-display text-2xl">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="grid gap-1 border-b border-border/70 pb-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4">
      <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="text-sm">{value || "—"}</p>
    </div>
  );
}

function Silhouette({ label }: { label: string }) {
  return (
    <div className="grid aspect-[3/4] w-full place-items-center border border-border bg-muted/30 text-muted-foreground">
      <svg viewBox="0 0 120 160" className="h-40 w-28" aria-hidden="true">
        <circle cx="60" cy="42" r="22" fill="currentColor" opacity="0.45" />
        <path d="M24 148c4-36 20-54 36-54s32 18 36 54" fill="currentColor" opacity="0.45" />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}

function VideoCard({ url }: { url: string }) {
  const embed = embedUrl(url);
  if (embed) {
    return (
      <div className="border border-border">
        <iframe title={url} src={embed} className="aspect-video w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        <a href={url} target="_blank" rel="noopener noreferrer" className="block truncate px-3 py-2 text-xs underline decoration-primary underline-offset-4">
          {url}
        </a>
      </div>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="block border border-border p-4 text-sm underline decoration-primary underline-offset-4">
      {url}
    </a>
  );
}

function embedUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname === "youtu.be") {
      const id = parsed.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}
