"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/lang";
import { checkIsAdmin } from "@/lib/auth";
import { currentContract } from "@/lib/contracts";
import { DEMO_ARTIST_SESSION, DEMO_CONTRACTS, DEMO_DOCUMENTS, DEMO_INTERESTS, DEMO_OFFERS, isDemoMode } from "@/lib/demo";
import { displayDateToIso, fileLabel, isoToDisplayDate, normalizeProfile, profilePayload } from "@/lib/artist-ficha";
import { removeStoredFile, signedFileUrl, signedFileUrls, uploadWithProgress } from "@/lib/storage";
import { OfferDetails } from "@/components/offers/OfferDetails";
import { AttachmentDrop, AttachmentRow, ChipGroup, ColorField, Section, SelectField, TagField, TextField } from "@/components/artist/FichaFields";
import { ProfileView } from "@/components/artist/ProfileView";
import { ArtistTeam } from "@/components/artist/ArtistTeam";
import {
  ARTIST_CATEGORIES,
  CIRCUS_SKILLS,
  DANCE_STYLES,
  EYE_COLORS,
  HAIR_COLORS,
  DOCUMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  LANGUAGE_LEVELS,
  SHIRT_SIZES,
  SINGING_STYLES,
  artistDisplayName,
  statusLabel,
  type ArtistDocument,
  type ArtistProfile,
  type AwardItem,
  type Contract,
  type EducationItem,
  type ExperienceItem,
  type LanguageLevel,
  type Offer,
} from "@/lib/types";

const TABS = [
  { id: "perfil", es: "Detalles", en: "Details" },
  { id: "ofertas", es: "Ofertas y comunicados", en: "Offers" },
  { id: "estado", es: "Mi estado", en: "My status" },
] as const;

type PhotoItem = {
  path: string;
  preview: string;
  name: string;
  size: number | null;
  progress: number | null;
};

type TabId = (typeof TABS)[number]["id"];

export default function PerfilPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <PerfilContent />
    </Suspense>
  );
}

function PerfilContent() {
  const searchParams = useSearchParams();
  const editing = searchParams.get("editar") === "1";
  const [savedProfile, setSavedProfile] = useState<ArtistProfile | null>(null);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [profile, setProfile] = useState<ArtistProfile | null>(null);
  const [documents, setDocuments] = useState<ArtistDocument[]>([]);
  const [photoItems, setPhotoItems] = useState<PhotoItem[]>([]);
  const [cvMeta, setCvMeta] = useState<{ name: string; size: number | null; progress: number | null } | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [interested, setInterested] = useState<Record<string, boolean>>({});
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [tab, setTab] = useState<TabId>("perfil");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const { tr } = useLang();

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-foreground";

  async function refreshMedia(nextProfile: ArtistProfile, nextDocs: ArtistDocument[]) {
    const paths = nextProfile.photos ?? [];
    const previews = isDemoMode()
      ? paths
      : (((await signedFileUrls("artist-photos", paths)).filter(Boolean) as string[]) ?? []);
    setPhotoItems(
      paths.map((path, index) => ({
        path,
        preview: previews[index] || path,
        name: fileLabel(path),
        size: null,
        progress: null,
      })),
    );
    if (nextProfile.cv_url) {
      setCvMeta({ name: fileLabel(nextProfile.cv_url), size: null, progress: null });
    } else {
      setCvMeta(null);
    }
    void nextDocs;
  }

  async function loadDocuments(artistId: string) {
    if (isDemoMode()) {
      const docs = DEMO_DOCUMENTS.filter((item) => item.artist_id === artistId);
      setDocuments(docs);
      return docs;
    }
    const { data, error: docsError } = await supabase
      .from("artist_documents")
      .select("*")
      .eq("artist_id", artistId)
      .order("uploaded_at", { ascending: false });
    if (docsError) {
      setError("No se pudieron cargar los documentos: " + docsError.message);
      return [];
    }
    const docs = (data ?? []) as ArtistDocument[];
    setDocuments(docs);
    return docs;
  }

  useEffect(() => {
    async function load() {
      if (isDemoMode()) {
        setUser({ id: "demo-user-1", email: DEMO_ARTIST_SESSION.email ?? undefined });
        const demoProfile = normalizeProfile(DEMO_ARTIST_SESSION);
        setProfile(demoProfile);
        setSavedProfile(demoProfile);
        setDocuments(DEMO_DOCUMENTS.filter((item) => item.artist_id === DEMO_ARTIST_SESSION.id));
        await refreshMedia(demoProfile, DEMO_DOCUMENTS);
        setOffers(DEMO_OFFERS.filter((offer) => !offer.category_filter || offer.category_filter === DEMO_ARTIST_SESSION.main_category));
        setInterested(Object.fromEntries(DEMO_INTERESTS.map((item) => [item.offer_id, true])));
        setContracts(DEMO_CONTRACTS.filter((item) => item.artist_id === DEMO_ARTIST_SESSION.id));
        setLoading(false);
        return;
      }

      const {
        data: { user: nextUser },
      } = await supabase.auth.getUser();
      if (!nextUser) {
        router.push("/login");
        return;
      }
      if (await checkIsAdmin()) {
        router.replace("/admin");
        return;
      }
      setUser(nextUser);

      const { data: ensured, error: profileError } = await supabase.rpc("ensure_artist_profile");
      if (profileError || !ensured) {
        setError(profileError?.message || "No se pudo cargar el perfil.");
        setLoading(false);
        return;
      }
      let nextProfile = normalizeProfile(ensured as ArtistProfile);
      if (nextUser.email && nextProfile.email !== nextUser.email) {
        await supabase.from("artist_profiles").update({ email: nextUser.email }).eq("id", nextProfile.id);
        nextProfile = { ...nextProfile, email: nextUser.email };
      }

      setProfile(nextProfile);
      setSavedProfile(nextProfile);
      const docs = await loadDocuments(nextProfile.id);
      await refreshMedia(nextProfile, docs);

      const [{ data: offerRows }, { data: interestRows }, { data: contractRows }] = await Promise.all([
        supabase.from("offers").select("*").order("created_at", { ascending: false }),
        supabase.from("offer_interests").select("*").eq("artist_id", nextProfile.id),
        supabase.from("contracts").select("*").eq("artist_id", nextProfile.id).order("end_date", { ascending: false }),
      ]);
      const visibleOffers = ((offerRows ?? []) as Offer[]).filter(
        (offer) => !offer.category_filter || offer.category_filter === nextProfile?.main_category,
      );
      setOffers(visibleOffers);
      setInterested(Object.fromEntries(((interestRows ?? []) as { offer_id: string }[]).map((item) => [item.offer_id, true])));
      setContracts((contractRows ?? []) as Contract[]);
      setLoading(false);
    }
    void load();
  }, [router]);

  function updateField<K extends keyof ArtistProfile>(field: K, value: ArtistProfile[K]) {
    setProfile((current) => (current ? { ...current, [field]: value } : current));
  }

  function updateLanguage(index: number, value: LanguageLevel) {
    const next = [...(profile?.language_levels ?? [])];
    next[index] = value;
    updateField("language_levels", next);
  }

  function updateExperience(index: number, value: ExperienceItem) {
    const next = [...(profile?.experience ?? [])];
    next[index] = value;
    updateField("experience", next);
  }

  function updateEducation(index: number, value: EducationItem) {
    const next = [...(profile?.education ?? [])];
    next[index] = value;
    updateField("education", next);
  }

  function updateAward(index: number, value: AwardItem) {
    const next = [...(profile?.awards ?? [])];
    next[index] = value;
    updateField("awards", next);
  }

  async function persistProfile(next: ArtistProfile) {
    if (!user) return false;
    const { error: updateError } = await supabase
      .from("artist_profiles")
      .update({
        ...profilePayload(next),
        email: user.email ?? next.email,
      })
      .eq("user_id", user.id);
    if (updateError) {
      setError("Error al guardar: " + updateError.message);
      return false;
    }
    return true;
  }

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    setMessage("");
    setError("");
    if (isDemoMode()) {
      setSavedProfile(profile);
      setMessage("Perfil guardado correctamente");
      setSaving(false);
      router.push("/perfil");
      return;
    }
    const ok = await persistProfile(profile);
    if (ok) {
      setSavedProfile(profile);
      setMessage("Perfil guardado correctamente");
      router.push("/perfil");
    }
    setSaving(false);
  }

  async function handlePhotoFiles(files: File[]) {
    if (!profile || files.length === 0) return;
    const room = 10 - (profile.photos?.length ?? 0);
    const chosen = files.filter((file) => file.type.startsWith("image/")).slice(0, Math.max(room, 0));
    if (chosen.length === 0) {
      setError(room <= 0 ? "Ya tienes 10 fotos." : "Selecciona archivos de imagen.");
      return;
    }
    setUploading(true);
    setMessage("");
    setError("");
    const uploaded: string[] = [];
    const failures: string[] = [];
    for (const file of chosen) {
      const preview = URL.createObjectURL(file);
      setPhotoItems((current) => [
        ...current,
        { path: preview, preview, name: file.name, size: file.size, progress: 8 },
      ]);
      if (isDemoMode()) {
        uploaded.push(preview);
        setPhotoItems((current) => current.map((item) => (item.path === preview ? { ...item, progress: 100 } : item)));
        continue;
      }
      if (!user) {
        failures.push(`${file.name}: Sesión no válida`);
        continue;
      }
      const fileExt = file.name.split(".").pop();
      const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const result = await uploadWithProgress("artist-photos", path, file, (percent) => {
        setPhotoItems((current) => current.map((item) => (item.path === preview ? { ...item, progress: percent } : item)));
      });
      if (result.error) failures.push(`${file.name}: ${result.error}`);
      else uploaded.push(path);
    }
    if (uploaded.length > 0) {
      const nextPhotos = [...(profile.photos || []), ...uploaded].slice(0, 10);
      const nextProfile = { ...profile, photos: nextPhotos };
      setProfile(nextProfile);
      if (!isDemoMode()) {
        const saved = await persistProfile(nextProfile);
        if (!saved) {
          setUploading(false);
          return;
        }
        await refreshMedia(nextProfile, documents);
      } else {
        setPhotoItems((current) =>
          current.map((item) => ({ ...item, progress: null })),
        );
      }
    }
    if (failures.length > 0) setError("No se pudieron subir algunas fotos. " + failures.join(" · "));
    else if (uploaded.length > 0) setMessage("Fotos subidas y guardadas");
    setUploading(false);
  }

  async function handleDeletePhoto(index: number) {
    if (!profile) return;
    const photos = [...(profile.photos || [])];
    const [removed] = photos.splice(index, 1);
    const nextProfile = { ...profile, photos };
    setProfile(nextProfile);
    setPhotoItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
    if (isDemoMode()) return;
    if (removed) await removeStoredFile("artist-photos", removed);
    const saved = await persistProfile(nextProfile);
    if (saved) {
      await refreshMedia(nextProfile, documents);
      setMessage("Foto eliminada");
    }
  }

  async function handleDocumentFiles(files: File[], type: string) {
    const file = files[0];
    if (!file || !profile) return;
    setUploading(true);
    setMessage("");
    setError("");
    if (type === "cv") setCvMeta({ name: file.name, size: file.size, progress: 12 });
    if (isDemoMode()) {
      if (type === "cv") {
        setProfile({ ...profile, cv_url: file.name });
        setCvMeta({ name: file.name, size: file.size, progress: null });
      } else {
        setDocuments([
          {
            id: `demo-doc-${Date.now()}`,
            artist_id: profile.id,
            document_type: type,
            file_name: file.name,
            file_url: file.name,
            file_size: file.size,
            uploaded_at: new Date().toISOString(),
          },
          ...documents.filter((item) => item.document_type !== type),
        ]);
      }
      setMessage("Documento subido");
      setUploading(false);
      return;
    }
    if (!user) {
      setError("Sesión no válida");
      setUploading(false);
      return;
    }
    const fileExt = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
    const result = await uploadWithProgress("artist-documents", path, file, (percent) => {
      if (type === "cv") setCvMeta({ name: file.name, size: file.size, progress: percent });
    });
    if (result.error) {
      setError("Error al subir archivo: " + result.error);
      setUploading(false);
      return;
    }
    if (type === "cv") {
      const nextProfile = { ...profile, cv_url: path };
      setProfile(nextProfile);
      setCvMeta({ name: file.name, size: file.size, progress: null });
      const saved = await persistProfile(nextProfile);
      if (!saved) {
        setUploading(false);
        return;
      }
    } else {
      const previous = documents.filter((item) => item.document_type === type);
      const { error: insertError } = await supabase.from("artist_documents").insert({
        artist_id: profile.id,
        document_type: type,
        file_name: file.name,
        file_url: path,
        file_size: file.size,
      });
      if (insertError) {
        setError("El archivo se subió, pero no se pudo registrar el documento: " + insertError.message);
        setUploading(false);
        return;
      }
      for (const doc of previous) {
        if (doc.file_url) await removeStoredFile("artist-documents", doc.file_url);
        await supabase.from("artist_documents").delete().eq("id", doc.id);
      }
      await loadDocuments(profile.id);
    }
    setMessage("Documento subido");
    setUploading(false);
  }

  async function handleDeleteDocument(doc: ArtistDocument) {
    if (!profile) return;
    if (isDemoMode()) {
      setDocuments(documents.filter((item) => item.id !== doc.id));
      return;
    }
    if (doc.file_url) await removeStoredFile("artist-documents", doc.file_url);
    const { error: deleteError } = await supabase.from("artist_documents").delete().eq("id", doc.id);
    if (deleteError) {
      setError("No se pudo eliminar el documento: " + deleteError.message);
      return;
    }
    await loadDocuments(profile.id);
    setMessage("Documento eliminado");
  }

  async function handleDeleteCv() {
    if (!profile?.cv_url) return;
    if (!isDemoMode()) {
      await removeStoredFile("artist-documents", profile.cv_url);
      const nextProfile = { ...profile, cv_url: null };
      setProfile(nextProfile);
      await persistProfile(nextProfile);
    } else {
      setProfile({ ...profile, cv_url: null });
    }
    setCvMeta(null);
    setMessage("CV eliminado");
  }

  async function toggleInterest(offerId: string) {
    if (!profile) return;
    const currently = Boolean(interested[offerId]);
    if (isDemoMode()) {
      setInterested({ ...interested, [offerId]: !currently });
      return;
    }
    if (currently) {
      const { error: deleteError } = await supabase
        .from("offer_interests")
        .delete()
        .eq("offer_id", offerId)
        .eq("artist_id", profile.id);
      if (deleteError) {
        setError(deleteError.message);
        return;
      }
    } else {
      const { error: insertError } = await supabase.from("offer_interests").insert({
        offer_id: offerId,
        artist_id: profile.id,
      });
      if (insertError) {
        setError(insertError.message);
        return;
      }
    }
    setInterested({ ...interested, [offerId]: !currently });
  }

  async function openDocument(value: string | null) {
    if (!value) return;
    if (isDemoMode()) return;
    const url = await signedFileUrl("artist-documents", value);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
    else setError("No se pudo generar el enlace de descarga.");
  }

  const activeContract = useMemo(() => currentContract(contracts), [contracts]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader page="artists" />
        <div className="flex min-h-screen items-center justify-center text-foreground">{tr("Cargando perfil...", "Loading profile...")}</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader page="artists" />
        <div className="flex min-h-screen items-center justify-center px-4 text-center text-sm text-destructive">
          {error || "No se pudo cargar el perfil."}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page="artists" />
      <div className={`mx-auto px-5 pb-16 pt-32 lg:px-10 ${editing ? "max-w-4xl" : "max-w-6xl"}`}>
        {editing ? (
          <div className="mb-8">
            <p className="eyebrow">{tr("Portal de artistas", "Artist portal")}</p>
            <h1 className="mt-3 font-display text-4xl">{tr("Editar perfil", "Edit profile")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{user?.email}</p>
          </div>
        ) : null}

        {!editing ? (
          <div className="mb-8 flex flex-wrap gap-2">
            {TABS.filter((item) => item.id !== "perfil").map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`border px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] ${
                  tab === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                }`}
              >
                {tr(item.es, item.en)}
              </button>
            ))}
            {tab !== "perfil" ? (
              <button type="button" onClick={() => setTab("perfil")} className="border border-border px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
                {tr("Volver al perfil", "Back to profile")}
              </button>
            ) : null}
          </div>
        ) : null}

        {tab === "perfil" && !editing ? (
          <ProfileView
            profile={profile}
            photos={photoItems.map((item) => item.preview)}
            documents={documents}
            onOpenCv={() => void openDocument(profile.cv_url)}
            onEdit={() => router.push("/perfil?editar=1")}
            editLabel={tr("Editar perfil", "Edit profile")}
            tr={tr}
            detailsFooter={<ArtistTeam />}
          />
        ) : null}

        {tab === "perfil" && editing ? (
          <div className="space-y-8">
            <Section title={tr("Datos personales", "Personal details")}>
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label={tr("Nombre completo", "Full name")} value={profile.full_name || ""} onChange={(value) => updateField("full_name", value)} className={fieldClass} />
                <TextField label={tr("Nombre artístico", "Stage name")} value={profile.artistic_name || ""} onChange={(value) => updateField("artistic_name", value)} className={fieldClass} />
                <TextField label={tr("Nacionalidad", "Nationality")} value={profile.nationality || ""} onChange={(value) => updateField("nationality", value)} className={fieldClass} />
                <TextField
                  label={tr("Fecha de nacimiento", "Date of birth")}
                  value={isoToDisplayDate(profile.birth_date)}
                  onChange={(value) => updateField("birth_date", displayDateToIso(value))}
                  className={fieldClass}
                  hint={tr("dd/mm/aaaa", "dd/mm/yyyy")}
                />
                <SelectField
                  label={tr("Género", "Gender")}
                  value={profile.gender || ""}
                  onChange={(value) => updateField("gender", value)}
                  className={fieldClass}
                  placeholder={tr("Selecciona...", "Select...")}
                  options={GENDER_OPTIONS.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
                />
                <SelectField
                  label={tr("Tipo de documento", "Document type")}
                  value={profile.document_type || ""}
                  onChange={(value) => updateField("document_type", value)}
                  className={fieldClass}
                  placeholder={tr("Selecciona...", "Select...")}
                  options={DOCUMENT_TYPE_OPTIONS.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
                />
                <TextField label={tr("Número de documento", "Document number")} value={profile.document_number || ""} onChange={(value) => updateField("document_number", value)} className={fieldClass} />
                <TextField label={tr("Teléfono", "Phone")} value={profile.phone || ""} onChange={(value) => updateField("phone", value)} className={fieldClass} />
                <TextField label="WhatsApp" value={profile.whatsapp || ""} onChange={(value) => updateField("whatsapp", value)} className={fieldClass} />
                <TextField label={tr("Ciudad de residencia", "City of residence")} value={profile.address_city || ""} onChange={(value) => updateField("address_city", value)} className={fieldClass} />
                <TextField label={tr("País de residencia", "Country of residence")} value={profile.address_country || ""} onChange={(value) => updateField("address_country", value)} className={fieldClass} />
              </div>
            </Section>

            <Section title={tr("Medidas", "Measurements")}>
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label={tr("Estatura (cm)", "Height (cm)")} value={profile.height_cm?.toString() || ""} onChange={(value) => updateField("height_cm", value ? Number(value) : null)} className={fieldClass} type="number" />
                <TextField label={tr("Peso (kg)", "Weight (kg)")} value={profile.weight_kg?.toString() || ""} onChange={(value) => updateField("weight_kg", value ? Number(value) : null)} className={fieldClass} type="number" />
                <SelectField
                  label={tr("Talla de camisa / top", "Shirt / top size")}
                  value={profile.shirt_size || ""}
                  onChange={(value) => updateField("shirt_size", value)}
                  className={fieldClass}
                  placeholder={tr("Selecciona...", "Select...")}
                  options={SHIRT_SIZES.map((size) => ({ value: size, label: size }))}
                />
                <TextField label={tr("Talla de pantalón", "Pants size")} value={profile.pants_size || ""} onChange={(value) => updateField("pants_size", value)} className={fieldClass} />
                <TextField label={tr("Talla de calzado (EU/US)", "Shoe size (EU/US)")} value={profile.shoe_size || ""} onChange={(value) => updateField("shoe_size", value)} className={fieldClass} />
                <ColorField label={tr("Color de cabello", "Hair color")} value={profile.hair_color || ""} options={HAIR_COLORS} otherLabel={tr("Otro", "Other")} onChange={(value) => updateField("hair_color", value)} className={fieldClass} />
                <ColorField label={tr("Color de ojos", "Eye color")} value={profile.eye_color || ""} options={EYE_COLORS} otherLabel={tr("Otro", "Other")} onChange={(value) => updateField("eye_color", value)} className={fieldClass} />
              </div>
            </Section>

            <Section title={tr("Especialidades", "Specialties")}>
              <div className="space-y-5">
                <SelectField
                  label={tr("Categoría principal", "Main category")}
                  value={profile.main_category || ""}
                  onChange={(value) => updateField("main_category", value)}
                  className={fieldClass}
                  placeholder={tr("Selecciona...", "Select...")}
                  options={ARTIST_CATEGORIES.map((item) => ({ value: item.value, label: item.label }))}
                />
                <TextField
                  label={tr("Fecha de disponibilidad", "Available from")}
                  value={isoToDisplayDate(profile.availability_date)}
                  onChange={(value) => updateField("availability_date", displayDateToIso(value))}
                  className={fieldClass}
                  hint={tr("dd/mm/aaaa", "dd/mm/yyyy")}
                />
                <p className="text-sm text-muted-foreground">
                  {tr("Estado", "Status")}: {statusLabel(profile.status)}
                </p>
                <ChipGroup label={tr("Estilos de baile", "Dance styles")} options={DANCE_STYLES} value={profile.dance_styles ?? []} onChange={(value) => updateField("dance_styles", value)} />
                <ChipGroup label={tr("Canto: tipo de voz y géneros", "Singing: voice type and genres")} options={SINGING_STYLES} value={profile.singing_styles ?? []} onChange={(value) => updateField("singing_styles", value)} />
                <TagField label={tr("Instrumentos", "Instruments")} value={profile.instruments ?? []} onChange={(value) => updateField("instruments", value)} placeholder={tr("Ej. guitarra", "E.g. guitar")} addLabel={tr("Agregar", "Add")} className={fieldClass} />
                <ChipGroup label={tr("Acrobacia / circo", "Acrobatics / circus")} options={CIRCUS_SKILLS} value={profile.circus_skills ?? []} onChange={(value) => updateField("circus_skills", value)} />
                <TagField label={tr("Otras habilidades", "Other skills")} value={profile.other_skills ?? []} onChange={(value) => updateField("other_skills", value)} placeholder={tr("Ej. actuación", "E.g. acting")} addLabel={tr("Agregar", "Add")} className={fieldClass} />
              </div>
            </Section>

            <Section title={tr("Sobre mí", "About me")}>
              <textarea
                value={profile.bio || ""}
                onChange={(event) => updateField("bio", event.target.value)}
                rows={5}
                className={fieldClass}
              />
            </Section>

            <Section title={tr("Idiomas", "Languages")}>
              <div className="space-y-3">
                {(profile.language_levels ?? []).map((item, index) => (
                  <div key={`lang-${index}`} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                    <TextField label={tr("Idioma", "Language")} value={item.language} onChange={(value) => updateLanguage(index, { ...item, language: value })} className={fieldClass} />
                    <SelectField
                      label={tr("Nivel", "Level")}
                      value={item.level}
                      onChange={(value) => updateLanguage(index, { ...item, level: value })}
                      className={fieldClass}
                      placeholder={tr("Selecciona...", "Select...")}
                      options={LANGUAGE_LEVELS.map((level) => ({ value: level.value, label: tr(level.es, level.en) }))}
                    />
                    <button type="button" className="self-end pb-2 text-sm text-destructive" onClick={() => updateField("language_levels", (profile.language_levels ?? []).filter((_, itemIndex) => itemIndex !== index))}>
                      {tr("Quitar", "Remove")}
                    </button>
                  </div>
                ))}
                <button type="button" className="border border-border px-3 py-2 text-xs uppercase tracking-[0.14em]" onClick={() => updateField("language_levels", [...(profile.language_levels ?? []), { language: "", level: "" }])}>
                  {tr("Agregar idioma", "Add language")}
                </button>
              </div>
            </Section>

            <Section title={tr("Trayectoria", "Career")}>
              <div className="space-y-6">
                <TextField label={tr("Años de experiencia", "Years of experience")} value={profile.years_experience?.toString() || ""} onChange={(value) => updateField("years_experience", value ? Number(value) : null)} className={fieldClass} type="number" />
                <RepeatBlock
                  title={tr("Experiencia", "Experience")}
                  addLabel={tr("Agregar experiencia", "Add experience")}
                  onAdd={() => updateField("experience", [...(profile.experience ?? []), { company: "", role: "", place: "", year: "" }])}
                >
                  {(profile.experience ?? []).map((item, index) => (
                    <div key={`exp-${index}`} className="grid gap-3 border border-border p-3 md:grid-cols-2">
                      <TextField label={tr("Empresa / proyecto", "Company / project")} value={item.company} onChange={(value) => updateExperience(index, { ...item, company: value })} className={fieldClass} />
                      <TextField label={tr("Rol", "Role")} value={item.role} onChange={(value) => updateExperience(index, { ...item, role: value })} className={fieldClass} />
                      <TextField label={tr("Lugar", "Place")} value={item.place} onChange={(value) => updateExperience(index, { ...item, place: value })} className={fieldClass} />
                      <TextField label={tr("Año", "Year")} value={item.year} onChange={(value) => updateExperience(index, { ...item, year: value })} className={fieldClass} />
                      <button type="button" className="text-left text-sm text-destructive" onClick={() => updateField("experience", (profile.experience ?? []).filter((_, itemIndex) => itemIndex !== index))}>
                        {tr("Quitar", "Remove")}
                      </button>
                    </div>
                  ))}
                </RepeatBlock>
                <RepeatBlock
                  title={tr("Formación", "Training")}
                  addLabel={tr("Agregar formación", "Add training")}
                  onAdd={() => updateField("education", [...(profile.education ?? []), { institution: "", study: "", year: "" }])}
                >
                  {(profile.education ?? []).map((item, index) => (
                    <div key={`edu-${index}`} className="grid gap-3 border border-border p-3 md:grid-cols-3">
                      <TextField label={tr("Institución", "Institution")} value={item.institution} onChange={(value) => updateEducation(index, { ...item, institution: value })} className={fieldClass} />
                      <TextField label={tr("Estudio", "Study")} value={item.study} onChange={(value) => updateEducation(index, { ...item, study: value })} className={fieldClass} />
                      <TextField label={tr("Año", "Year")} value={item.year} onChange={(value) => updateEducation(index, { ...item, year: value })} className={fieldClass} />
                      <button type="button" className="text-left text-sm text-destructive" onClick={() => updateField("education", (profile.education ?? []).filter((_, itemIndex) => itemIndex !== index))}>
                        {tr("Quitar", "Remove")}
                      </button>
                    </div>
                  ))}
                </RepeatBlock>
                <RepeatBlock
                  title={tr("Premios y reconocimientos", "Awards and recognition")}
                  addLabel={tr("Agregar premio", "Add award")}
                  onAdd={() => updateField("awards", [...(profile.awards ?? []), { name: "", year: "" }])}
                >
                  {(profile.awards ?? []).map((item, index) => (
                    <div key={`award-${index}`} className="grid gap-3 border border-border p-3 md:grid-cols-2">
                      <TextField label={tr("Nombre", "Name")} value={item.name} onChange={(value) => updateAward(index, { ...item, name: value })} className={fieldClass} />
                      <TextField label={tr("Año", "Year")} value={item.year} onChange={(value) => updateAward(index, { ...item, year: value })} className={fieldClass} />
                      <button type="button" className="text-left text-sm text-destructive" onClick={() => updateField("awards", (profile.awards ?? []).filter((_, itemIndex) => itemIndex !== index))}>
                        {tr("Quitar", "Remove")}
                      </button>
                    </div>
                  ))}
                </RepeatBlock>
                <div className="grid gap-4 md:grid-cols-2">
                  <TextField label="Instagram" value={profile.instagram || ""} onChange={(value) => updateField("instagram", value)} className={fieldClass} />
                  <TextField label="TikTok" value={profile.tiktok || ""} onChange={(value) => updateField("tiktok", value)} className={fieldClass} />
                  <TextField label="YouTube" value={profile.youtube || ""} onChange={(value) => updateField("youtube", value)} className={fieldClass} />
                  <TextField label="Facebook" value={profile.facebook || ""} onChange={(value) => updateField("facebook", value)} className={fieldClass} />
                  <TextField label={tr("Sitio web", "Website")} value={profile.website || ""} onChange={(value) => updateField("website", value)} className={fieldClass} />
                </div>
              </div>
            </Section>

            <Section title={tr("Fotos y videos", "Photos and videos")}>
              <div className="space-y-6">
                <div>
                  <p className="mb-2 text-sm text-foreground/80">{tr("Videos (hasta 10 enlaces)", "Videos (up to 10 links)")}</p>
                  <div className="space-y-2">
                    {(profile.videos && profile.videos.length > 0 ? profile.videos : [""]).map((url, index) => (
                      <div key={`video-${index}`} className="flex gap-2">
                        <input
                          value={url}
                          onChange={(event) => {
                            const videos = [...(profile.videos && profile.videos.length > 0 ? profile.videos : [""])];
                            videos[index] = event.target.value;
                            updateField("videos", videos);
                          }}
                          placeholder="https://"
                          className={fieldClass}
                        />
                        <button
                          type="button"
                          aria-label={tr("Quitar video", "Remove video")}
                          className="border border-border px-3 text-destructive"
                          onClick={() => updateField("videos", (profile.videos ?? []).filter((_, itemIndex) => itemIndex !== index))}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  {(profile.videos?.length ?? 0) < 10 ? (
                    <button
                      type="button"
                      className="mt-3 border border-border px-3 py-2 text-xs uppercase tracking-[0.14em]"
                      onClick={() => updateField("videos", [...(profile.videos ?? []), ""])}
                    >
                      {tr("+ Agregar video", "+ Add video")}
                    </button>
                  ) : null}
                </div>
                <AttachmentDrop
                  label={tr("Fotos (hasta 10)", "Photos (up to 10)")}
                  hint={tr("Haz clic o arrastra las fotos aquí.", "Click or drag photos here.")}
                  accept="image/*"
                  multiple
                  disabled={uploading || photoItems.length >= 10}
                  onFiles={(files) => void handlePhotoFiles(files)}
                />
                <ul className="space-y-2">
                  {photoItems.map((item, index) => (
                    <AttachmentRow
                      key={`${item.path}-${index}`}
                      name={item.name}
                      size={item.size}
                      progress={item.progress}
                      preview={item.preview}
                      viewLabel={tr("Ver", "View")}
                      removeLabel={tr("Quitar foto", "Remove photo")}
                      onRemove={() => void handleDeletePhoto(index)}
                    />
                  ))}
                </ul>
              </div>
            </Section>

            <Section title={tr("Documentos", "Documents")}>
              <div className="space-y-5">
                <DocumentSlot
                  label={tr("CV (PDF)", "CV (PDF)")}
                  hint={tr("Haz clic o arrastra el CV en PDF.", "Click or drag the CV PDF here.")}
                  accept=".pdf,application/pdf"
                  file={profile.cv_url ? { name: cvMeta?.name || fileLabel(profile.cv_url), size: cvMeta?.size ?? null, progress: cvMeta?.progress ?? null } : null}
                  viewLabel={tr("Ver", "View")}
                  removeLabel={tr("Quitar", "Remove")}
                  disabled={uploading}
                  onFiles={(files) => void handleDocumentFiles(files, "cv")}
                  onView={() => void openDocument(profile.cv_url)}
                  onRemove={() => void handleDeleteCv()}
                />
                <DocumentSlot
                  label={tr("Cédula / documento", "ID document")}
                  hint={tr("Haz clic o arrastra la cédula o el documento.", "Click or drag the ID document here.")}
                  accept=".pdf,image/*"
                  file={documentFile(documents, "cedula")}
                  viewLabel={tr("Ver", "View")}
                  removeLabel={tr("Quitar", "Remove")}
                  disabled={uploading}
                  onFiles={(files) => void handleDocumentFiles(files, "cedula")}
                  onView={() => void openDocument(documents.find((item) => item.document_type === "cedula")?.file_url ?? null)}
                  onRemove={() => {
                    const doc = documents.find((item) => item.document_type === "cedula");
                    if (doc) void handleDeleteDocument(doc);
                  }}
                />
                <DocumentSlot
                  label={tr("Pasaporte", "Passport")}
                  hint={tr("Haz clic o arrastra el pasaporte.", "Click or drag the passport here.")}
                  accept=".pdf,image/*"
                  file={documentFile(documents, "pasaporte")}
                  viewLabel={tr("Ver", "View")}
                  removeLabel={tr("Quitar", "Remove")}
                  disabled={uploading}
                  onFiles={(files) => void handleDocumentFiles(files, "pasaporte")}
                  onView={() => void openDocument(documents.find((item) => item.document_type === "pasaporte")?.file_url ?? null)}
                  onRemove={() => {
                    const doc = documents.find((item) => item.document_type === "pasaporte");
                    if (doc) void handleDeleteDocument(doc);
                  }}
                />
              </div>
            </Section>

            <div className="flex flex-wrap gap-3">
              <Button onClick={() => void handleSave()} disabled={saving || uploading} variant="lux" size="xl">
                {saving ? tr("Guardando...", "Saving...") : tr("Guardar", "Save")}
              </Button>
              <Button
                type="button"
                variant="luxOutline"
                size="xl"
                onClick={() => {
                  if (savedProfile) setProfile(savedProfile);
                  router.push("/perfil");
                }}
              >
                {tr("Cancelar", "Cancel")}
              </Button>
            </div>
          </div>
        ) : null}

        {tab === "ofertas" ? (
          <section className="space-y-4">
            {offers.length === 0 ? <p className="text-sm text-muted-foreground">{tr("No hay ofertas por ahora.", "There are no offers yet.")}</p> : null}
            {offers.map((offer) => (
              <article key={offer.id} className="border border-border bg-stage p-6">
                <OfferDetails offer={offer} allCategoriesLabel={tr("Todas las categorías", "All categories")} />
                <Button className="mt-4" variant={interested[offer.id] ? "lux" : "luxOutline"} onClick={() => void toggleInterest(offer.id)}>
                  {interested[offer.id] ? tr("Quitar interés", "Remove interest") : tr("Me interesa", "I'm interested")}
                </Button>
              </article>
            ))}
          </section>
        ) : null}

        {tab === "estado" ? (
          <section className="border border-border bg-stage p-6">
            <h2 className="mb-4 font-display text-2xl">{tr("Mi estado", "My status")}</h2>
            <p className="text-sm text-muted-foreground">{tr("Este estado lo actualiza el equipo de Vivo.", "The Vivo team updates this status.")}</p>
            <p className="mt-4 font-display text-4xl">{statusLabel(profile.status)}</p>
            <div className="mt-8 border-t border-border pt-6">
              <h3 className="font-display text-2xl">{tr("Contrato actual", "Current contract")}</h3>
              {activeContract ? (
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">{tr("Tipo", "Type")}</dt>
                    <dd>{activeContract.contract_type}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{tr("Lugar", "Place")}</dt>
                    <dd>{activeContract.place || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{tr("Inicio", "Start")}</dt>
                    <dd>{activeContract.start_date || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{tr("Fin", "End")}</dt>
                    <dd>{activeContract.end_date || "—"}</dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">{tr("No hay un contrato activo.", "There is no active contract.")}</p>
              )}
            </div>
            <p className="mt-6 text-xs text-muted-foreground">{artistDisplayName(profile)}</p>
          </section>
        ) : null}

        {uploading ? <p className="mt-4 text-sm text-muted-foreground">{tr("Subiendo...", "Uploading...")}</p> : null}
        {message ? <p className="mt-4 text-sm text-success">{message}</p> : null}
        {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      </div>
    </div>
  );
}

function RepeatBlock({
  title,
  addLabel,
  onAdd,
  children,
}: {
  title: string;
  addLabel: string;
  onAdd: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h3 className="font-display text-xl">{title}</h3>
      {children}
      <button type="button" className="border border-border px-3 py-2 text-xs uppercase tracking-[0.14em]" onClick={onAdd}>
        {addLabel}
      </button>
    </div>
  );
}

function documentFile(documents: ArtistDocument[], type: string) {
  const doc = documents.find((item) => item.document_type === type);
  if (!doc) return null;
  return { name: doc.file_name || fileLabel(doc.file_url), size: doc.file_size ?? null, progress: null };
}

function DocumentSlot({
  label,
  hint,
  accept,
  file,
  viewLabel,
  removeLabel,
  disabled,
  onFiles,
  onView,
  onRemove,
}: {
  label: string;
  hint: string;
  accept: string;
  file: { name: string; size: number | null; progress: number | null } | null;
  viewLabel: string;
  removeLabel: string;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  onView: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="space-y-2">
      <AttachmentDrop label={label} hint={hint} accept={accept} disabled={disabled} onFiles={onFiles} />
      {file ? (
        <ul>
          <AttachmentRow
            name={file.name}
            size={file.size}
            progress={file.progress}
            viewLabel={viewLabel}
            removeLabel={removeLabel}
            onView={onView}
            onRemove={onRemove}
          />
        </ul>
      ) : null}
    </div>
  );
}
