"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { fileLabel, optionLabel, specialtyValues } from "@/lib/artist-ficha";
import {
  DOCUMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  LANGUAGE_LEVELS,
  artistDisplayName,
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
}) {
  const [tab, setTab] = useState<ViewTab>("detalles");
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setLightbox(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);
  const mainPhoto = photos[0] || null;
  const gallery = photos.slice(1);
  const specialties = specialtyValues(profile);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl">{artistDisplayName(profile)}</h1>
          <p className="mt-2 text-sm uppercase tracking-[0.18em] text-muted-foreground">Vivo Talent Agency</p>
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

      <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <button type="button" className="block w-full" onClick={() => mainPhoto && setLightbox(mainPhoto)} disabled={!mainPhoto}>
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
                {gallery.map((url) => (
                  <button key={url} type="button" className="block w-full" onClick={() => setLightbox(url)}>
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
              </Block>
              <Block title={tr("Datos personales", "Personal details")}>
                <Row label={tr("Nombre completo", "Full name")} value={profile.full_name} />
                <Row label={tr("Nombre artístico", "Stage name")} value={profile.artistic_name} />
                <Row label={tr("Nacionalidad", "Nationality")} value={profile.nationality} />
                <Row label={tr("Fecha de nacimiento", "Date of birth")} value={formatDateEs(profile.birth_date)} />
                <Row label={tr("Género", "Gender")} value={optionLabel(GENDER_OPTIONS, profile.gender)} />
                <Row label={tr("Tipo de documento", "Document type")} value={optionLabel(DOCUMENT_TYPE_OPTIONS, profile.document_type)} />
                <Row label={tr("Número de documento", "Document number")} value={profile.document_number} />
                <Row label={tr("Teléfono", "Phone")} value={profile.phone || profile.phone_whatsapp} />
                <Row label="WhatsApp" value={profile.whatsapp || profile.phone_whatsapp} />
              </Block>
              <Block title={tr("Residencia", "Residence")}>
                <Row label={tr("Ciudad de residencia", "City of residence")} value={profile.address_city} />
                <Row label={tr("País de residencia", "Country of residence")} value={profile.address_country} />
              </Block>
              <Block title={tr("Medidas y apariencia", "Measurements and appearance")}>
                <Row label={tr("Estatura", "Height")} value={profile.height_cm ? `${profile.height_cm} cm` : null} />
                <Row label={tr("Peso", "Weight")} value={profile.weight_kg ? `${profile.weight_kg} kg` : null} />
                <Row label={tr("Talla de camisa / top", "Shirt / top size")} value={profile.shirt_size} />
                <Row label={tr("Talla de pantalón", "Pants size")} value={profile.pants_size} />
                <Row label={tr("Talla de calzado", "Shoe size")} value={profile.shoe_size} />
                <Row label={tr("Color de cabello", "Hair color")} value={profile.hair_color} />
                <Row label={tr("Color de ojos", "Eye color")} value={profile.eye_color} />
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
              <Block title={tr("Redes / enlaces", "Social links")}>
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
              <Block title={tr("Experiencia", "Experience")}>
                <ItemList
                  empty={tr("Sin experiencia registrada.", "No experience recorded.")}
                  items={(profile.experience ?? []).map((item) => [item.company, item.role, item.place, item.year].filter(Boolean).join(" · "))}
                />
              </Block>
              <Block title={tr("Formación", "Training")}>
                <ItemList
                  empty={tr("Sin formación registrada.", "No training recorded.")}
                  items={(profile.education ?? []).map((item) => [item.institution, item.study, item.year].filter(Boolean).join(" · "))}
                />
              </Block>
              <Block title={tr("Premios y reconocimientos", "Awards and recognition")}>
                <ItemList
                  empty={tr("Sin premios registrados.", "No awards recorded.")}
                  items={(profile.awards ?? []).map((item) => [item.name, item.year].filter(Boolean).join(" · "))}
                />
              </Block>
              <Block title="CV">
                {profile.cv_url ? (
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span>{fileLabel(profile.cv_url)}</span>
                    {cvHref ? (
                      <>
                        <a href={cvHref} target="_blank" rel="noopener noreferrer" className="underline decoration-primary underline-offset-4">
                          {tr("Ver", "View")}
                        </a>
                        <a href={cvHref} download className="underline decoration-primary underline-offset-4">
                          {tr("Descargar", "Download")}
                        </a>
                      </>
                    ) : (
                      <button type="button" className="underline decoration-primary underline-offset-4" onClick={onOpenCv}>
                        {tr("Ver", "View")}
                      </button>
                    )}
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

      {lightbox ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-6" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute right-5 top-5 z-20 border border-white/40 px-3 py-1 text-xs uppercase tracking-[0.16em] text-white"
            onClick={() => setLightbox(null)}
          >
            {tr("Cerrar", "Close")}
          </button>
          <button type="button" className="absolute inset-0" aria-label={tr("Cerrar foto", "Close photo")} onClick={() => setLightbox(null)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox} alt="" className="relative z-10 max-h-[90vh] max-w-full object-contain" />
        </div>
      ) : null}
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

function ItemList({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="space-y-2 text-sm">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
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
