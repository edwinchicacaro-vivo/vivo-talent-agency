"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/lang";
import { checkIsAdmin } from "@/lib/auth";
import { currentContract } from "@/lib/contracts";
import { DEMO_ARTIST_SESSION, DEMO_CONTRACTS, DEMO_DOCUMENTS, DEMO_INTERESTS, DEMO_OFFERS, isDemoMode } from "@/lib/demo";
import { removeStoredFile, signedFileUrl, signedFileUrls } from "@/lib/storage";
import {
  ARTIST_CATEGORIES,
  artistDisplayName,
  categoryLabel,
  statusLabel,
  type ArtistDocument,
  type ArtistProfile,
  type Contract,
  type Offer,
} from "@/lib/types";

const TABS = [
  { id: "perfil", es: "Mi perfil", en: "My profile" },
  { id: "fotos", es: "Fotos", en: "Photos" },
  { id: "documentos", es: "Documentos", en: "Documents" },
  { id: "ofertas", es: "Ofertas y comunicados", en: "Offers" },
  { id: "estado", es: "Mi estado", en: "My status" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function PerfilPage() {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [profile, setProfile] = useState<ArtistProfile | null>(null);
  const [documents, setDocuments] = useState<ArtistDocument[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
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
    if (isDemoMode()) {
      setPhotoPreviews(nextProfile.photos ?? []);
      return;
    }
    setPhotoPreviews(((await signedFileUrls("artist-photos", nextProfile.photos)).filter(Boolean) as string[]) ?? []);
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
        setProfile(DEMO_ARTIST_SESSION);
        setDocuments(DEMO_DOCUMENTS.filter((item) => item.artist_id === DEMO_ARTIST_SESSION.id));
        setPhotoPreviews(DEMO_ARTIST_SESSION.photos ?? []);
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

      const { data: existing, error: profileError } = await supabase
        .from("artist_profiles")
        .select("*")
        .eq("user_id", nextUser.id)
        .maybeSingle();

      if (profileError) {
        setError(profileError.message);
        setLoading(false);
        return;
      }

      let nextProfile = existing as ArtistProfile | null;
      if (!nextProfile) {
        const { data: created, error: insertError } = await supabase
          .from("artist_profiles")
          .insert({ user_id: nextUser.id, status: "nuevo", email: nextUser.email })
          .select()
          .single();
        if (insertError) {
          setError("No se pudo crear el perfil: " + insertError.message);
          setLoading(false);
          return;
        }
        nextProfile = created as ArtistProfile;
      } else if (nextUser.email && nextProfile.email !== nextUser.email) {
        await supabase.from("artist_profiles").update({ email: nextUser.email }).eq("id", nextProfile.id);
        nextProfile = { ...nextProfile, email: nextUser.email };
      }

      setProfile(nextProfile);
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

  async function persistProfile(next: ArtistProfile) {
    if (!user) return false;
    const { error: updateError } = await supabase
      .from("artist_profiles")
      .update({
        full_name: next.full_name,
        artistic_name: next.artistic_name,
        phone_whatsapp: next.phone_whatsapp,
        nationality: next.nationality,
        main_category: next.main_category,
        years_experience: next.years_experience,
        address_city: next.address_city,
        address_country: next.address_country,
        photos: next.photos,
        videos: next.videos,
        cv_url: next.cv_url,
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
      setMessage("Perfil guardado correctamente");
      setSaving(false);
      return;
    }
    const ok = await persistProfile(profile);
    if (ok) setMessage("Perfil guardado correctamente");
    setSaving(false);
  }

  async function uploadFile(file: File, bucket: string) {
    if (!user) return { path: null, error: "Sesión no válida" };
    const fileExt = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file);
    if (uploadError) return { path: null, error: uploadError.message };
    return { path, error: null };
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0 || !profile) return;
    setUploading(true);
    setMessage("");
    setError("");
    const uploaded: string[] = [];
    const failures: string[] = [];
    for (const file of Array.from(files).slice(0, 10)) {
      if (isDemoMode()) {
        uploaded.push(URL.createObjectURL(file));
        continue;
      }
      const result = await uploadFile(file, "artist-photos");
      if (result.path) uploaded.push(result.path);
      else failures.push(`${file.name}: ${result.error}`);
    }
    if (uploaded.length > 0) {
      const nextPhotos = [...(profile.photos || []), ...uploaded].slice(0, 10);
      const nextProfile = { ...profile, photos: nextPhotos };
      setProfile(nextProfile);
      if (!isDemoMode()) {
        const saved = await persistProfile(nextProfile);
        if (!saved) {
          setUploading(false);
          e.target.value = "";
          return;
        }
        await refreshMedia(nextProfile, documents);
      } else {
        setPhotoPreviews(nextPhotos);
      }
    }
    if (failures.length > 0) {
      setError("No se pudieron subir algunas fotos. " + failures.join(" · "));
    } else if (uploaded.length > 0) {
      setMessage("Fotos subidas y guardadas");
    } else {
      setError("No se subió ninguna foto.");
    }
    setUploading(false);
    e.target.value = "";
  }

  async function handleDeletePhoto(index: number) {
    if (!profile) return;
    const photos = [...(profile.photos || [])];
    const [removed] = photos.splice(index, 1);
    const nextProfile = { ...profile, photos };
    setProfile(nextProfile);
    if (isDemoMode()) {
      setPhotoPreviews(photos);
      return;
    }
    if (removed) await removeStoredFile("artist-photos", removed);
    const saved = await persistProfile(nextProfile);
    if (saved) {
      await refreshMedia(nextProfile, documents);
      setMessage("Foto eliminada");
    }
  }

  async function handleDocumentUpload(e: React.ChangeEvent<HTMLInputElement>, type: string) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    setUploading(true);
    setMessage("");
    setError("");
    if (isDemoMode()) {
      if (type === "cv") {
        setProfile({ ...profile, cv_url: file.name });
      } else {
        setDocuments([
          {
            id: `demo-doc-${Date.now()}`,
            artist_id: profile.id,
            document_type: type,
            file_name: file.name,
            file_url: file.name,
            uploaded_at: new Date().toISOString(),
          },
          ...documents,
        ]);
      }
      setMessage("Documento subido");
      setUploading(false);
      e.target.value = "";
      return;
    }
    const result = await uploadFile(file, "artist-documents");
    if (!result.path) {
      setError("Error al subir archivo: " + result.error);
      setUploading(false);
      e.target.value = "";
      return;
    }
    if (type === "cv") {
      const nextProfile = { ...profile, cv_url: result.path };
      setProfile(nextProfile);
      const saved = await persistProfile(nextProfile);
      if (!saved) {
        setUploading(false);
        e.target.value = "";
        return;
      }
    } else {
      const { error: insertError } = await supabase.from("artist_documents").insert({
        artist_id: profile.id,
        document_type: type,
        file_name: file.name,
        file_url: result.path,
      });
      if (insertError) {
        setError("El archivo se subió, pero no se pudo registrar el documento: " + insertError.message);
        setUploading(false);
        e.target.value = "";
        return;
      }
      await loadDocuments(profile.id);
    }
    setMessage("Documento subido");
    setUploading(false);
    e.target.value = "";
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
      <div className="mx-auto max-w-4xl px-5 pb-16 pt-32 lg:px-10">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow">{tr("Portal de artistas", "Artist portal")}</p>
            <h1 className="mt-3 font-display text-4xl">{tr("Mi perfil de artista", "My artist profile")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <Button
            variant="luxOutline"
            onClick={() => {
              if (isDemoMode()) {
                router.push("/");
                return;
              }
              void supabase.auth.signOut().then(() => router.push("/"));
            }}
          >
            {tr("Cerrar sesión", "Sign out")}
          </Button>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {TABS.map((item) => (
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
        </div>

        {tab === "perfil" ? (
          <div className="space-y-8">
            <section className="border border-border bg-stage p-6">
              <h2 className="mb-4 font-display text-2xl">{tr("Datos personales", "Personal details")}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label={tr("Nombre completo", "Full name")} value={profile.full_name || ""} onChange={(value) => updateField("full_name", value)} className={fieldClass} />
                <Field label={tr("Nombre artístico", "Stage name")} value={profile.artistic_name || ""} onChange={(value) => updateField("artistic_name", value)} className={fieldClass} />
                <Field label={tr("Teléfono / WhatsApp", "Phone / WhatsApp")} value={profile.phone_whatsapp || ""} onChange={(value) => updateField("phone_whatsapp", value)} className={fieldClass} />
                <Field label={tr("Nacionalidad", "Nationality")} value={profile.nationality || ""} onChange={(value) => updateField("nationality", value)} className={fieldClass} />
                <Field label={tr("Ciudad", "City")} value={profile.address_city || ""} onChange={(value) => updateField("address_city", value)} className={fieldClass} />
                <Field label={tr("País", "Country")} value={profile.address_country || ""} onChange={(value) => updateField("address_country", value)} className={fieldClass} />
              </div>
            </section>
            <section className="border border-border bg-stage p-6">
              <h2 className="mb-4 font-display text-2xl">{tr("Disciplina y disponibilidad", "Discipline and availability")}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm text-foreground/80">{tr("Categoría principal", "Main category")}</label>
                  <select value={profile.main_category || ""} onChange={(e) => updateField("main_category", e.target.value)} className={fieldClass}>
                    <option value="">{tr("Selecciona...", "Select...")}</option>
                    {ARTIST_CATEGORIES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm text-foreground/80">{tr("Años de experiencia", "Years of experience")}</label>
                  <input
                    type="number"
                    value={profile.years_experience || ""}
                    onChange={(e) => updateField("years_experience", parseInt(e.target.value, 10) || null)}
                    className={fieldClass}
                  />
                </div>
              </div>
            </section>
            <section className="border border-border bg-stage p-6">
              <h2 className="mb-4 font-display text-2xl">{tr("Videos (hasta 10 enlaces)", "Videos (up to 10 links)")}</h2>
              <textarea
                placeholder={tr("Pega los enlaces (uno por línea)", "Paste the links (one per line)")}
                value={(profile.videos || []).join("\n")}
                onChange={(e) => updateField("videos", e.target.value.split("\n").filter(Boolean))}
                rows={4}
                className={fieldClass}
              />
            </section>
            <Button onClick={() => void handleSave()} disabled={saving || uploading} variant="lux" size="xl">
              {saving ? tr("Guardando...", "Saving...") : tr("Guardar perfil", "Save profile")}
            </Button>
          </div>
        ) : null}

        {tab === "fotos" ? (
          <section className="border border-border bg-stage p-6">
            <h2 className="mb-4 font-display text-2xl">{tr("Fotos (hasta 10)", "Photos (up to 10)")}</h2>
            <input type="file" accept="image/*" multiple onChange={(e) => void handlePhotoUpload(e)} disabled={uploading} className="text-sm" />
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {photoPreviews.map((url, index) => (
                <div key={`${url}-${index}`} className="space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-32 w-full object-cover" />
                  <button type="button" className="text-xs uppercase tracking-[0.16em] text-destructive" onClick={() => void handleDeletePhoto(index)}>
                    {tr("Eliminar", "Delete")}
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {tab === "documentos" ? (
          <section className="border border-border bg-stage p-6">
            <h2 className="mb-4 font-display text-2xl">{tr("CV y documentos", "CV and documents")}</h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("CV (PDF)", "CV (PDF)")}</label>
                <input type="file" accept=".pdf" onChange={(e) => void handleDocumentUpload(e, "cv")} disabled={uploading} />
                {profile.cv_url ? (
                  <p className="mt-2 flex gap-3 text-xs">
                    <button type="button" className="text-success underline" onClick={() => void openDocument(profile.cv_url)}>
                      {tr("CV subido", "CV uploaded")}
                    </button>
                    <button type="button" className="text-destructive" onClick={() => void handleDeleteCv()}>
                      {tr("Eliminar", "Delete")}
                    </button>
                  </p>
                ) : null}
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Cédula / Documento", "ID document")}</label>
                <input type="file" accept=".pdf,image/*" onChange={(e) => void handleDocumentUpload(e, "cedula")} disabled={uploading} />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Pasaporte", "Passport")}</label>
                <input type="file" accept=".pdf,image/*" onChange={(e) => void handleDocumentUpload(e, "pasaporte")} disabled={uploading} />
              </div>
              <ul className="space-y-2 border-t border-border pt-4 text-sm">
                {documents.length === 0 ? <li className="text-muted-foreground">{tr("Todavía no hay documentos cargados.", "No documents uploaded yet.")}</li> : null}
                {documents.map((doc) => (
                  <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {doc.document_type} — {doc.file_name}
                    </span>
                    <span className="flex gap-3 text-xs">
                      <button type="button" className="underline" onClick={() => void openDocument(doc.file_url)}>
                        {tr("Ver", "View")}
                      </button>
                      <button type="button" className="text-destructive" onClick={() => void handleDeleteDocument(doc)}>
                        {tr("Eliminar", "Delete")}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {tab === "ofertas" ? (
          <section className="space-y-4">
            {offers.length === 0 ? <p className="text-sm text-muted-foreground">{tr("No hay ofertas por ahora.", "There are no offers yet.")}</p> : null}
            {offers.map((offer) => (
              <article key={offer.id} className="border border-border bg-stage p-6">
                {offer.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={offer.image_url} alt="" className="mb-4 h-40 w-full object-cover" />
                ) : null}
                <p className="eyebrow">{offer.category_filter ? categoryLabel(offer.category_filter) : tr("Todas las categorías", "All categories")}</p>
                <h2 className="mt-2 font-display text-3xl">{offer.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{offer.description}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  {[offer.event_date, offer.place, offer.deadline ? `${tr("Límite", "Deadline")} ${offer.deadline}` : null].filter(Boolean).join(" · ")}
                </p>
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

function Field({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm text-foreground/80">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className={className} />
    </div>
  );
}
