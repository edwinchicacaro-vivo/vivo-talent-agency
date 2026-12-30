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
import { UnsavedGuard } from "@/components/artist/UnsavedGuard";
import { ProfileView } from "@/components/artist/ProfileView";
import { ArtistFichaForm } from "@/components/artist/ArtistFichaForm";
import { DEFAULT_FORM_CONFIG, missingRequiredFields, type ArtistFormConfig, type CustomFieldValue, type FormFieldConfig } from "@/lib/artist-form-config";
import { clearPendingRegister, loadArtistFormConfig, readPendingRegister, writeDemoCustomFields } from "@/lib/artist-form-store";
import { LegalConsentPrompt } from "@/components/legal/LegalConsentPrompt";
import { consentFromUnknown, consentMetadata, isMinorBirthDate, profileHasCurrentConsent, type LegalConsentRecord } from "@/lib/legal-consent";
import { prepareUpload } from "@/lib/uploads";
import { ArtistTeam } from "@/components/artist/ArtistTeam";
import { GroupNotice, GroupSummary } from "@/components/artist/GroupPanel";
import { demoGroupState, demoLeaveGroup, demoRequestGroup, demoRespondInvite, demoTransferLeader } from "@/lib/demo-groups";
import type { ArtistGroupState, GroupType } from "@/lib/groups";
import { ThemeToggle, WorkThemeProvider } from "@/lib/work-theme";
import {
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
  const [formConfig, setFormConfig] = useState<ArtistFormConfig>(DEFAULT_FORM_CONFIG);
  const [needsConsent, setNeedsConsent] = useState(false);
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
        setFormConfig(await loadArtistFormConfig());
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
      const pending = readPendingRegister(nextUser.email);
      const meta = (nextUser.user_metadata ?? {}) as Record<string, unknown>;
      const metaCustom =
        meta.custom_fields && typeof meta.custom_fields === "object"
          ? (meta.custom_fields as ArtistProfile["custom_fields"])
          : null;
      const metaConsent = consentFromUnknown(meta.legal_consent) ?? consentFromUnknown(meta);
      if (pending || meta.first_name || meta.last_name || metaCustom || metaConsent) {
        const mergedCustom = { ...(nextProfile.custom_fields ?? {}), ...(metaCustom ?? {}), ...(pending?.custom_fields ?? {}) };
        const firstName = nextProfile.first_name || pending?.first_name || (typeof meta.first_name === "string" ? meta.first_name : "") || null;
        const lastName = nextProfile.last_name || pending?.last_name || (typeof meta.last_name === "string" ? meta.last_name : "") || null;
        const consent = pending?.consent ?? metaConsent;
        const patch = {
          first_name: firstName,
          last_name: lastName,
          full_name: [firstName, lastName].filter(Boolean).join(" ") || nextProfile.full_name,
          custom_fields: mergedCustom,
          ...(consent && !profileHasCurrentConsent(nextProfile)
            ? {
                terms_accepted_at: consent.terms_accepted_at,
                privacy_accepted_at: consent.privacy_accepted_at,
                sensitive_data_accepted_at: consent.sensitive_data_accepted_at,
                legal_policy_version: consent.legal_policy_version,
                guardian_authorized_at: consent.guardian_authorized_at ?? nextProfile.guardian_authorized_at ?? null,
              }
            : {}),
        };
        await supabase.from("artist_profiles").update(patch).eq("id", nextProfile.id);
        nextProfile = normalizeProfile({ ...nextProfile, ...patch });
        if (pending) clearPendingRegister();
      }
      setNeedsConsent(!profileHasCurrentConsent(nextProfile));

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
      setFormConfig(await loadArtistFormConfig());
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

  function updateCustom(id: string, value: CustomFieldValue) {
    setProfile((current) =>
      current ? { ...current, custom_fields: { ...(current.custom_fields ?? {}), [id]: value } } : current,
    );
  }

  async function handleCustomFile(field: FormFieldConfig, file: File) {
    if (!profile) return;
    setUploading(true);
    setError("");
    if (isDemoMode()) {
      updateCustom(field.id, file.name);
      setUploading(false);
      return;
    }
    if (!user) {
      setError("Sesión no válida");
      setUploading(false);
      return;
    }
    const prepared = await prepareUpload("artist-documents", file, tr);
    if (prepared.error) {
      setError(prepared.error);
      setUploading(false);
      return;
    }
    const fileExt = prepared.file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
    const result = await uploadWithProgress("artist-documents", path, prepared.file, () => undefined);
    if (result.error) {
      setError("Error al subir archivo: " + result.error);
      setUploading(false);
      return;
    }
    const nextProfile = { ...profile, custom_fields: { ...(profile.custom_fields ?? {}), [field.id]: path } };
    setProfile(nextProfile);
    await persistProfile(nextProfile);
    setUploading(false);
  }

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    setMessage("");
    setError("");
    const missing = missingRequiredFields(formConfig, profile, documents, tr);
    if (missing.length > 0) {
      setError(`${tr("Este campo es obligatorio", "This field is required")}: ${missing.join(", ")}`);
      setSaving(false);
      return;
    }
    if (isMinorBirthDate(profile.birth_date) && !profile.guardian_authorized_at) {
      setError(tr("Si el artista es menor de 18 años, el representante legal debe autorizar el registro.", "If the artist is under 18, a legal guardian must authorize registration."));
      setNeedsConsent(true);
      setSaving(false);
      return;
    }
    if (isDemoMode()) {
      try {
        if (groupKind !== "no" && !groupState.membership) {
          setGroupState(demoRequestGroup(profile.id, profile.email ?? null, groupKind, groupEmails.split(/[,\s]+/).filter(Boolean), groupName));
        }
        writeDemoCustomFields(profile.id, profile.custom_fields ?? {});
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
    const chosen = files.slice(0, Math.max(room, 0));
    if (chosen.length === 0) {
      setError(room <= 0 ? tr("Ya tienes 10 fotos.", "You already have 10 photos.") : tr("Selecciona archivos de imagen.", "Select image files."));
      return;
    }
    setUploading(true);
    setMessage("");
    setError("");
    const uploaded: string[] = [];
    const failures: string[] = [];
    for (const file of chosen) {
      const prepared = await prepareUpload("artist-photos", file, tr);
      if (prepared.error) {
        failures.push(`${file.name}: ${prepared.error}`);
        continue;
      }
      const preview = URL.createObjectURL(prepared.file);
      setPhotoItems((current) => [
        ...current,
        { path: preview, preview, name: prepared.file.name, size: prepared.file.size, progress: 8 },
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
      const fileExt = prepared.file.name.split(".").pop();
      const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const result = await uploadWithProgress("artist-photos", path, prepared.file, (percent) => {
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
    const prepared = await prepareUpload("artist-documents", file, tr);
    if (prepared.error) {
      setError(prepared.error);
      return;
    }
    const ready = prepared.file;
    setUploading(true);
    setMessage("");
    setError("");
    if (type === "cv") setCvMeta({ name: ready.name, size: ready.size, progress: 12 });
    if (isDemoMode()) {
      if (type === "cv") {
        setProfile({ ...profile, cv_url: ready.name });
        setCvMeta({ name: ready.name, size: ready.size, progress: null });
      } else {
        setDocuments([
          {
            id: `demo-doc-${Date.now()}`,
            artist_id: profile.id,
            document_type: type,
            file_name: ready.name,
            file_url: ready.name,
            file_size: ready.size,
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
    const fileExt = ready.name.split(".").pop();
    const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
    const result = await uploadWithProgress("artist-documents", path, ready, (percent) => {
      if (type === "cv") setCvMeta({ name: ready.name, size: ready.size, progress: percent });
    });
    if (result.error) {
      setError("Error al subir archivo: " + result.error);
      setUploading(false);
      return;
    }
    if (type === "cv") {
      const nextProfile = { ...profile, cv_url: path };
      setProfile(nextProfile);
      setCvMeta({ name: ready.name, size: ready.size, progress: null });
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
        file_name: ready.name,
        file_url: path,
        file_size: ready.size,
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
            formConfig={formConfig}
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
            <ArtistFichaForm
              profile={profile}
              config={formConfig}
              documents={documents}
              photoItems={photoItems}
              cvMeta={cvMeta}
              fieldClass={fieldClass}
              tr={tr}
              uploading={uploading}
              otherType={otherType}
              otherName={otherName}
              groupKind={groupKind}
              groupEmails={groupEmails}
              groupName={groupName}
              onUpdate={updateField}
              onLanguage={updateLanguage}
              onCustom={updateCustom}
              onCustomFile={(field, file) => void handleCustomFile(field, file)}
              onPhotoFiles={(files) => void handlePhotoFiles(files)}
              onMainPhoto={(index) => void handleMainPhoto(index)}
              onDeletePhoto={(index) => void handleDeletePhoto(index)}
              onDocumentFiles={(files, type, description, replace) => void handleDocumentFiles(files, type, description, replace)}
              onOpenDocument={(value) => void openDocument(value)}
              onDeleteDocument={(doc) => void handleDeleteDocument(doc)}
              onDeleteCv={() => void handleDeleteCv()}
              onOtherType={setOtherType}
              onOtherName={setOtherName}
              onGroupKind={setGroupKind}
              onGroupEmails={setGroupEmails}
              onGroupName={setGroupName}
            />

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
        {needsConsent ? (
          <LegalConsentPrompt
            birthDate={profile.birth_date}
            onAccept={async (consent: LegalConsentRecord) => {
              if (isDemoMode()) {
                const next = { ...profile, ...consent };
                setProfile(next);
                setSavedProfile(next);
                setNeedsConsent(false);
                return;
              }
              const { error: consentError } = await supabase.from("artist_profiles").update(consent).eq("id", profile.id);
              if (consentError) throw new Error(consentError.message);
              await supabase.auth.updateUser({ data: consentMetadata(consent) });
              const next = { ...profile, ...consent };
              setProfile(next);
              setSavedProfile(next);
              setNeedsConsent(false);
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

