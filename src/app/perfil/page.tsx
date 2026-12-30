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
import { fileLabel, normalizeProfile, orderedPhotos, profilePayload } from "@/lib/artist-ficha";
import { removeStoredFile, signedFileUrl, signedFileUrls, uploadWithProgress } from "@/lib/storage";
import { OfferDetails } from "@/components/offers/OfferDetails";
import { AttachmentDrop, AttachmentRow, ColorField, Section, SelectField, TextField } from "@/components/artist/FichaFields";
import { DatePicker } from "@/components/artist/DatePicker";
import { UnsavedGuard } from "@/components/artist/UnsavedGuard";
import { PhoneField } from "@/components/artist/PhoneField";
import { SpecialtyFields } from "@/components/artist/SpecialtyFields";
import { ProfileView } from "@/components/artist/ProfileView";
import { ArtistTeam } from "@/components/artist/ArtistTeam";
import { GroupNotice, GroupSummary } from "@/components/artist/GroupPanel";
import { demoGroupState, demoLeaveGroup, demoRequestGroup, demoRespondInvite, demoTransferLeader } from "@/lib/demo-groups";
import type { ArtistGroupState, GroupType } from "@/lib/groups";
import { ThemeToggle, WorkThemeProvider } from "@/lib/work-theme";
import {
  ARTIST_CATEGORIES,
  ETHNICITY_OPTIONS,
  EYE_COLORS,
  HAIR_COLORS,
  DOCUMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  LANGUAGE_LEVELS,
  OTHER_DOCUMENT_TYPES,
  SHIRT_SIZES,
  artistDisplayName,
  statusLabel,
  type ArtistDocument,
  type ArtistProfile,
  type Contract,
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
    <WorkThemeProvider>
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <PerfilContent />
      </Suspense>
    </WorkThemeProvider>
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
  const [cvHref, setCvHref] = useState<string | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [interested, setInterested] = useState<Record<string, boolean>>({});
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [tab, setTab] = useState<TabId>("perfil");
  const [groupState, setGroupState] = useState<ArtistGroupState>({ invites: [], membership: null });
  const [groupKind, setGroupKind] = useState<"no" | GroupType>("no");
  const [groupEmails, setGroupEmails] = useState("");
  const [groupName, setGroupName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [otherType, setOtherType] = useState("examen_medico");
  const [otherName, setOtherName] = useState("");
  const dirty = Boolean(
    editing &&
      profile &&
      savedProfile &&
      JSON.stringify({ ...profilePayload(profile), photos: null, cv_url: null, main_photo: null }) !==
        JSON.stringify({ ...profilePayload(savedProfile), photos: null, cv_url: null, main_photo: null }),
  );
  const router = useRouter();
  const { tr } = useLang();

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-foreground";

  async function refreshMedia(nextProfile: ArtistProfile, nextDocs: ArtistDocument[]) {
    const paths = orderedPhotos(nextProfile);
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
      if (isDemoMode()) setCvHref("/demo/cv-lucia.pdf");
      else setCvHref(await signedFileUrl("artist-documents", nextProfile.cv_url));
    } else {
      setCvMeta(null);
      setCvHref(null);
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
        setGroupState(demoGroupState(DEMO_ARTIST_SESSION.id, DEMO_ARTIST_SESSION.email ?? null));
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
      const { data: groupData } = await supabase.rpc("my_artist_groups");
      if (groupData) setGroupState(groupData as ArtistGroupState);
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
      try {
        if (groupKind !== "no" && !groupState.membership) {
          setGroupState(demoRequestGroup(profile.id, profile.email ?? null, groupKind, groupEmails.split(/[,\s]+/).filter(Boolean), groupName));
        }
        setSavedProfile(profile);
        setMessage("Perfil guardado correctamente");
        router.push("/perfil");
      } catch (groupError) {
        setError(groupError instanceof Error ? groupError.message : "No se pudo guardar el vínculo.");
      }
      setSaving(false);
      return;
    }
    const ok = await persistProfile(profile);
    if (ok && groupKind !== "no" && !groupState.membership) {
      const { error: groupError } = await supabase.rpc("request_artist_group", {
        p_type: groupKind,
        p_emails: groupEmails.split(/[,\s]+/).filter(Boolean),
        p_name: groupName,
      });
      if (groupError) {
        setError(groupError.message);
        setSaving(false);
        return;
      }
    }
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

  async function handleMainPhoto(index: number) {
    if (!profile) return;
    const photos = [...(profile.photos || [])];
    const [chosen] = photos.splice(index, 1);
    if (!chosen) return;
    const nextPhotos = [chosen, ...photos];
    const nextProfile = { ...profile, photos: nextPhotos, main_photo: chosen };
    setProfile(nextProfile);
    setPhotoItems((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      return item ? [item, ...next] : current;
    });
    if (isDemoMode()) return;
    await persistProfile(nextProfile);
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

  async function handleDocumentFiles(files: File[], type: string, description?: string, replace = true) {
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
            description: description || null,
            uploaded_at: new Date().toISOString(),
          },
          ...(replace ? documents.filter((item) => item.document_type !== type) : documents),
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
      const previous = replace ? documents.filter((item) => item.document_type === type) : [];
      const { error: insertError } = await supabase.from("artist_documents").insert({
        artist_id: profile.id,
        document_type: type,
        file_name: file.name,
        file_url: path,
        file_size: file.size,
        description: description || null,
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
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">{tr("Portal de artistas", "Artist portal")}</p>
              <h1 className="mt-3 font-display text-4xl">{tr("Editar perfil", "Edit profile")}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{user?.email}</p>
            </div>
            <ThemeToggle />
          </div>
        ) : null}

        {!editing ? (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <ThemeToggle />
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
          <GroupNotice
            state={groupState}
            onRespond={(memberId, accept) => {
              void (async () => {
                if (!profile) return;
                if (isDemoMode()) {
                  setGroupState(demoRespondInvite(profile.id, profile.email ?? null, memberId, accept));
                  return;
                }
                const { data, error: inviteError } = await supabase.rpc("respond_group_invite", { p_member_id: memberId, p_accept: accept });
                if (inviteError) setError(inviteError.message);
                else if (data) setGroupState(data as ArtistGroupState);
              })();
            }}
          />
        ) : null}

        {tab === "perfil" && !editing ? (
          <ProfileView
            profile={profile}
            photos={photoItems.map((item) => item.preview)}
            documents={documents}
            cvHref={cvHref}
            onOpenCv={() => void openDocument(profile.cv_url)}
            onEdit={() => router.push("/perfil?editar=1")}
            editLabel={tr("Editar perfil", "Edit profile")}
            tr={tr}
            detailsFooter={<ArtistTeam />}
            groupBlock={
              <GroupSummary
                membership={groupState.membership}
                selfId={profile.id}
                onTransfer={(memberId) => {
                  void (async () => {
                    if (isDemoMode()) {
                      demoTransferLeader(memberId);
                      setGroupState(demoGroupState(profile.id, profile.email ?? null));
                      return;
                    }
                    const { data, error: transferError } = await supabase.rpc("transfer_group_leadership", { p_member_id: memberId });
                    if (transferError) setError(transferError.message);
                    else if (data) setGroupState(data as ArtistGroupState);
                  })();
                }}
                onLeave={() => {
                  void (async () => {
                    if (!groupState.membership) return;
                    if (isDemoMode()) {
                      setGroupState(demoLeaveGroup(profile.id, profile.email ?? null, groupState.membership.group_id));
                      return;
                    }
                    const { data, error: leaveError } = await supabase.rpc("leave_artist_group", { p_group_id: groupState.membership.group_id });
                    if (leaveError) setError(leaveError.message);
                    else if (data) setGroupState(data as ArtistGroupState);
                  })();
                }}
              />
            }
          />
        ) : null}

        {tab === "perfil" && editing ? (
          <div className="space-y-8">
            <Section title={tr("Datos personales", "Personal details")}>
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label={tr("Nombres", "First names")} value={profile.first_name || ""} onChange={(value) => updateField("first_name", value)} className={fieldClass} />
                <TextField label={tr("Apellidos", "Last names")} value={profile.last_name || ""} onChange={(value) => updateField("last_name", value)} className={fieldClass} />
                <TextField label={tr("Nombre artístico", "Stage name")} value={profile.artistic_name || ""} onChange={(value) => updateField("artistic_name", value)} className={fieldClass} />
                <TextField label={tr("Nacionalidad", "Nationality")} value={profile.nationality || ""} onChange={(value) => updateField("nationality", value)} className={fieldClass} />
                <DatePicker
                  label={tr("Fecha de nacimiento", "Date of birth")}
                  value={profile.birth_date?.slice(0, 10) || ""}
                  onChange={(value) => updateField("birth_date", value)}
                  className={fieldClass}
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
                <PhoneField label={tr("Teléfono", "Phone")} value={profile.phone || ""} onChange={(value) => updateField("phone", value)} className={fieldClass} searchLabel={tr("Buscar país", "Search country")} />
                <PhoneField label="WhatsApp" value={profile.whatsapp || ""} onChange={(value) => updateField("whatsapp", value)} className={fieldClass} searchLabel={tr("Buscar país", "Search country")} />
                <TextField label={tr("Ciudad de residencia", "City of residence")} value={profile.address_city || ""} onChange={(value) => updateField("address_city", value)} className={fieldClass} />
                <TextField label={tr("País de residencia", "Country of residence")} value={profile.address_country || ""} onChange={(value) => updateField("address_country", value)} className={fieldClass} />
              </div>
            </Section>

            <Section title={tr("Medidas y características físicas", "Measurements and physical traits")}>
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
                <SelectField
                  label={tr("Etnia / tono de piel", "Ethnicity / skin tone")}
                  value={profile.ethnicity || ""}
                  onChange={(value) => updateField("ethnicity", value)}
                  className={fieldClass}
                  placeholder={tr("Opcional", "Optional")}
                  options={ETHNICITY_OPTIONS.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
                />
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
                <SpecialtyFields profile={profile} onChange={updateField} className={fieldClass} tr={tr} />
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

            <Section title={tr("Disponibilidad", "Availability")}>
              <div className="space-y-4">
                <DatePicker
                  label={tr("Fecha de disponibilidad", "Available from")}
                  value={profile.availability_date?.slice(0, 10) || ""}
                  onChange={(value) => updateField("availability_date", value)}
                  className={fieldClass}
                />
                <label className="block text-sm text-foreground/80">
                  {tr("Observaciones sobre la disponibilidad", "Availability notes")}
                  <textarea
                    value={profile.availability_notes || ""}
                    onChange={(event) => updateField("availability_notes", event.target.value)}
                    rows={3}
                    placeholder={tr("Ej. solo contratos de 6 meses", "E.g. only 6-month contracts")}
                    className={`${fieldClass} mt-1`}
                  />
                </label>
                <p className="text-sm text-muted-foreground">
                  {tr("Estado", "Status")}: {statusLabel(profile.status)}
                </p>
              </div>
            </Section>

            <Section title={tr("Trayectoria", "Career")}>
              <div className="space-y-4">
                <TextField label={tr("Años de experiencia", "Years of experience")} value={profile.years_experience?.toString() || ""} onChange={(value) => updateField("years_experience", value ? Number(value) : null)} className={fieldClass} type="number" />
                <DocumentSlot
                  label={tr("Hoja de vida (PDF)", "CV (PDF)")}
                  hint={tr("Sube tu hoja de vida en PDF con tus espectáculos, lugares, roles, estudios, capacitaciones, premios y reconocimientos.", "Upload your CV in PDF with your shows, places, roles, studies, training, awards and recognition.")}
                  accept=".pdf,application/pdf"
                  file={profile.cv_url ? { name: cvMeta?.name || fileLabel(profile.cv_url), size: cvMeta?.size ?? null, progress: cvMeta?.progress ?? null } : null}
                  viewLabel={tr("Ver", "View")}
                  removeLabel={tr("Quitar", "Remove")}
                  disabled={uploading}
                  onFiles={(files) => void handleDocumentFiles(files, "cv")}
                  onView={() => void openDocument(profile.cv_url)}
                  onRemove={() => void handleDeleteCv()}
                />
              </div>
            </Section>

            <Section title={tr("Redes sociales", "Social media")}>
              <div className="grid gap-4 md:grid-cols-2">
                  <TextField label="Instagram" value={profile.instagram || ""} onChange={(value) => updateField("instagram", value)} className={fieldClass} />
                  <TextField label="TikTok" value={profile.tiktok || ""} onChange={(value) => updateField("tiktok", value)} className={fieldClass} />
                  <TextField label="YouTube" value={profile.youtube || ""} onChange={(value) => updateField("youtube", value)} className={fieldClass} />
                  <TextField label="Facebook" value={profile.facebook || ""} onChange={(value) => updateField("facebook", value)} className={fieldClass} />
                  <TextField label={tr("Sitio web", "Website")} value={profile.website || ""} onChange={(value) => updateField("website", value)} className={fieldClass} />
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
                  label={tr("Agregar fotos", "Add photos")}
                  hint={tr("Elige una o varias fotos, o arrástralas aquí. Máximo 10.", "Choose one or more photos, or drag them here. Maximum 10.")}
                  accept="image/*"
                  multiple
                  disabled={uploading || photoItems.length >= 10}
                  onFiles={(files) => void handlePhotoFiles(files)}
                />
                <ul className="space-y-2">
                  {photoItems.map((item, index) => (
                    <li key={`${item.path}-${index}`} className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={tr("Foto principal", "Main photo")}
                        className={`text-lg ${profile.main_photo === item.path || (!profile.main_photo && index === 0) ? "text-primary" : "text-muted-foreground"}`}
                        onClick={() => void handleMainPhoto(index)}
                      >
                        ★
                      </button>
                      <ul className="min-w-0 flex-1">
                        <AttachmentRow
                          name={item.name}
                          size={item.size}
                          progress={item.progress}
                          preview={item.preview}
                          viewLabel={tr("Ver", "View")}
                          removeLabel={tr("Quitar foto", "Remove photo")}
                          onRemove={() => void handleDeletePhoto(index)}
                        />
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            </Section>

            <Section title={tr("Documentos", "Documents")}>
              <div className="space-y-5">
                <p className="text-sm text-foreground/80">{tr("Cédula / Documento de identidad", "ID document")}</p>
                <DocumentSlot
                  label={tr("Frente", "Front")}
                  hint={tr("Haz clic o arrastra el frente del documento.", "Click or drag the front of the document.")}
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
                  label={tr("Reverso", "Back")}
                  hint={tr("Haz clic o arrastra el reverso del documento.", "Click or drag the back of the document.")}
                  accept=".pdf,image/*"
                  file={documentFile(documents, "cedula_reverso")}
                  viewLabel={tr("Ver", "View")}
                  removeLabel={tr("Quitar", "Remove")}
                  disabled={uploading}
                  onFiles={(files) => void handleDocumentFiles(files, "cedula_reverso")}
                  onView={() => void openDocument(documents.find((item) => item.document_type === "cedula_reverso")?.file_url ?? null)}
                  onRemove={() => {
                    const doc = documents.find((item) => item.document_type === "cedula_reverso");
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
                <div className="space-y-3 border-t border-border pt-4">
                  <p className="text-sm text-foreground/80">{tr("Otros documentos", "Other documents")}</p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <SelectField
                      label={tr("Tipo", "Type")}
                      value={otherType}
                      onChange={setOtherType}
                      className={fieldClass}
                      placeholder={tr("Selecciona...", "Select...")}
                      options={OTHER_DOCUMENT_TYPES.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
                    />
                    <TextField label={tr("Nombre o descripción", "Name or description")} value={otherName} onChange={setOtherName} className={fieldClass} />
                  </div>
                  <AttachmentDrop
                    label={tr("Agregar otro documento", "Add another document")}
                    hint={tr("PDF o imagen.", "PDF or image.")}
                    accept=".pdf,image/*"
                    disabled={uploading}
                    onFiles={(files) => {
                      void handleDocumentFiles(files, otherType || "otro", otherName, false);
                      setOtherName("");
                    }}
                  />
                  <ul className="space-y-2">
                    {documents.filter((doc) => !["cedula", "cedula_reverso", "pasaporte"].includes(doc.document_type)).map((doc) => (
                      <AttachmentRow
                        key={doc.id}
                        name={`${doc.description || doc.file_name || doc.document_type}`}
                        size={doc.file_size}
                        viewLabel={tr("Ver", "View")}
                        removeLabel={tr("Quitar", "Remove")}
                        onView={() => void openDocument(doc.file_url)}
                        onRemove={() => void handleDeleteDocument(doc)}
                      />
                    ))}
                  </ul>
                </div>
              </div>
            </Section>

            <Section title={tr("¿Te postulas como pareja o grupo?", "Are you applying as a pair or a group?")}>
              <div className="grid gap-4 md:grid-cols-2">
                <SelectField
                  label={tr("Tipo de postulación", "Application type")}
                  value={groupKind}
                  onChange={(value) => setGroupKind(value as "no" | GroupType)}
                  className={fieldClass}
                  placeholder={tr("Selecciona...", "Select...")}
                  options={[
                    { value: "no", label: tr("No", "No") },
                    { value: "pareja", label: tr("Pareja", "Pair") },
                    { value: "grupo", label: tr("Grupo", "Group") },
                  ]}
                />
                {groupKind !== "no" ? (
                  <TextField
                    label={groupKind === "grupo" ? tr("Correos de los integrantes", "Member emails") : tr("Correo de la otra persona", "Partner email")}
                    value={groupEmails}
                    onChange={setGroupEmails}
                    className={fieldClass}
                  />
                ) : null}
                {groupKind === "grupo" ? (
                  <TextField
                    label={tr("Nombre del grupo (opcional)", "Group name (optional)")}
                    value={groupName}
                    onChange={setGroupName}
                    className={fieldClass}
                  />
                ) : null}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {tr("El vínculo es opcional y no bloquea el registro. La otra persona verá la invitación al entrar a su perfil.", "Linking is optional and does not block registration. The other person will see the invitation when they open their profile.")}
              </p>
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
                  if (dirty) {
                    setLeaveOpen(true);
                    return;
                  }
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
        <UnsavedGuard dirty={dirty && !leaveOpen} onLeave={() => {
          if (savedProfile) setProfile(savedProfile);
        }} />
        {leaveOpen ? (
          <div className="fixed inset-0 z-[60] grid place-items-center bg-foreground/40 p-4">
            <div className="w-full max-w-md border border-border bg-stage p-6">
              <p className="text-sm leading-relaxed">Tienes cambios sin guardar. ¿Seguro que quieres salir sin guardar?</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" className="border border-border px-4 py-2 text-xs uppercase tracking-[0.14em]" onClick={() => setLeaveOpen(false)}>
                  Seguir editando
                </button>
                <button
                  type="button"
                  className="bg-primary px-4 py-2 text-xs uppercase tracking-[0.14em] text-primary-foreground"
                  onClick={() => {
                    setLeaveOpen(false);
                    if (savedProfile) setProfile(savedProfile);
                    router.push("/perfil");
                  }}
                >
                  Salir sin guardar
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {message ? <p className="mt-4 text-sm text-success">{message}</p> : null}
        {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      </div>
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
