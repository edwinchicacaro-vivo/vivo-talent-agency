"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAdminAccess } from "@/lib/admin-access";
import {
  DEMO_ARTISTS,
  DEMO_CONTRACTS,
  DEMO_DOCUMENTS,
  DEMO_NOTES,
  isDemoMode,
} from "@/lib/demo";
import { signedFileUrl, signedFileUrls } from "@/lib/storage";
import { supabase } from "@/lib/supabase/client";
import {
  ARTIST_STATUSES,
  ARTIST_STATUS_LABELS,
  artistDisplayName,
  categoryLabel,
  type AdminNote,
  type ArtistDocument,
  type ArtistProfile,
  type ArtistStatus,
  type Contract,
} from "@/lib/types";

const emptyContract = {
  contract_type: "",
  start_date: "",
  end_date: "",
  place: "",
  notes: "",
  alert_days: 30,
};

export function ArtistDetail() {
  const { canEdit } = useAdminAccess();
  const params = useParams<{ id: string }>();
  const artistId = params.id;
  const [artist, setArtist] = useState<ArtistProfile | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [documents, setDocuments] = useState<ArtistDocument[]>([]);
  const [docLinks, setDocLinks] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<AdminNote[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [noteText, setNoteText] = useState("");
  const [contractForm, setContractForm] = useState(emptyContract);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    if (isDemoMode()) {
      const found = DEMO_ARTISTS.find((item) => item.id === artistId) ?? null;
      setArtist(found);
      setPhotos(found?.photos ?? []);
      setDocuments(DEMO_DOCUMENTS.filter((item) => item.artist_id === artistId));
      setNotes(DEMO_NOTES.filter((item) => item.artist_id === artistId));
      setContracts(DEMO_CONTRACTS.filter((item) => item.artist_id === artistId));
      setLoading(false);
      return;
    }
    const [{ data: profile, error: profileError }, { data: docs }, { data: noteRows }, { data: contractRows }] =
      await Promise.all([
        supabase.from("artist_profiles").select("*").eq("id", artistId).single(),
        supabase.from("artist_documents").select("*").eq("artist_id", artistId).order("uploaded_at", { ascending: false }),
        supabase.from("admin_notes").select("*").eq("artist_id", artistId).order("created_at", { ascending: false }),
        supabase.from("contracts").select("*").eq("artist_id", artistId).order("end_date", { ascending: false }),
      ]);
    if (profileError || !profile) {
      setError(profileError?.message || "No se encontró el artista.");
      setLoading(false);
      return;
    }
    const nextArtist = profile as ArtistProfile;
    setArtist(nextArtist);
    const signedPhotos = (await signedFileUrls("artist-photos", nextArtist.photos)).filter(Boolean) as string[];
    setPhotos(signedPhotos);
    const nextDocs = (docs ?? []) as ArtistDocument[];
    setDocuments(nextDocs);
    const links: Record<string, string> = {};
    for (const doc of nextDocs) {
      const url = await signedFileUrl("artist-documents", doc.file_url);
      if (url) links[doc.id] = url;
    }
    if (nextArtist.cv_url) {
      const cv = await signedFileUrl("artist-documents", nextArtist.cv_url);
      if (cv) links.cv = cv;
    }
    setDocLinks(links);
    setNotes((noteRows ?? []) as AdminNote[]);
    setContracts((contractRows ?? []) as Contract[]);
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;
    async function run() {
      await load();
      if (cancelled) return;
    }
    void run();
    return () => {
      cancelled = true;
    };
    // Reload when the artist id in the route changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artistId]);

  async function saveStatus(status: ArtistStatus) {
    if (!artist) return;
    if (isDemoMode()) {
      setArtist({ ...artist, status });
      setMessage("Estado actualizado.");
      return;
    }
    const { error: updateError } = await supabase.from("artist_profiles").update({ status }).eq("id", artist.id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setArtist({ ...artist, status });
    setMessage("Estado actualizado.");
  }

  async function addNote() {
    if (!artist || !noteText.trim()) return;
    if (isDemoMode()) {
      setNotes([
        {
          id: `demo-note-${Date.now()}`,
          artist_id: artist.id,
          author_id: "demo-admin",
          body: noteText.trim(),
          created_at: new Date().toISOString(),
        },
        ...notes,
      ]);
      setNoteText("");
      return;
    }
    const { data: userData } = await supabase.auth.getUser();
    const { error: insertError } = await supabase.from("admin_notes").insert({
      artist_id: artist.id,
      author_id: userData.user?.id ?? null,
      body: noteText.trim(),
    });
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setNoteText("");
    await load();
  }

  async function saveContract() {
    if (!artist || !contractForm.contract_type.trim()) {
      setError("Indica el tipo de contrato.");
      return;
    }
    const payload = {
      artist_id: artist.id,
      contract_type: contractForm.contract_type.trim(),
      start_date: contractForm.start_date || null,
      end_date: contractForm.end_date || null,
      place: contractForm.place || null,
      notes: contractForm.notes || null,
      alert_days: Number(contractForm.alert_days) || 30,
    };
    if (isDemoMode()) {
      setContracts([{ id: `demo-contract-${Date.now()}`, ...payload }, ...contracts]);
      setContractForm(emptyContract);
      setMessage("Contrato guardado.");
      return;
    }
    const { error: insertError } = await supabase.from("contracts").insert(payload);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setContractForm(emptyContract);
    setMessage("Contrato guardado.");
    await load();
  }

  async function updateAlertDays(contract: Contract, alertDays: number) {
    if (isDemoMode()) {
      setContracts(contracts.map((item) => (item.id === contract.id ? { ...item, alert_days: alertDays } : item)));
      return;
    }
    const { error: updateError } = await supabase.from("contracts").update({ alert_days: alertDays }).eq("id", contract.id);
    if (updateError) setError(updateError.message);
    else setContracts(contracts.map((item) => (item.id === contract.id ? { ...item, alert_days: alertDays } : item)));
  }

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";

  if (loading) return <p className="text-sm text-muted-foreground">Cargando ficha...</p>;
  if (error && !artist) return <p className="text-sm text-destructive">{error}</p>;
  if (!artist) return <p className="text-sm text-muted-foreground">Artista no encontrado.</p>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{categoryLabel(artist.main_category)}</p>
          <h2 className="mt-2 font-display text-4xl">{artistDisplayName(artist)}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{artist.email}</p>
        </div>
        {canEdit ? (
        <label className="text-sm">
          Estado
          <select
            value={(artist.status as ArtistStatus) || "nuevo"}
            onChange={(event) => void saveStatus(event.target.value as ArtistStatus)}
            className={`${fieldClass} mt-1`}
          >
            {ARTIST_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ARTIST_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        ) : (
          <p className="text-sm text-muted-foreground">Estado: {ARTIST_STATUS_LABELS[(artist.status as ArtistStatus) || "nuevo"]}</p>
        )}
      </div>

      {message ? <p className="text-sm text-success">{message}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <section className="border border-border bg-stage p-6">
        <h3 className="mb-4 font-display text-2xl">Perfil</h3>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Item label="Nombre completo" value={artist.full_name} />
          <Item label="Nombre artístico" value={artist.artistic_name} />
          <Item label="Teléfono / WhatsApp" value={artist.phone_whatsapp} />
          <Item label="Nacionalidad" value={artist.nationality} />
          <Item label="Ciudad" value={artist.address_city} />
          <Item label="País" value={artist.address_country} />
          <Item label="Años de experiencia" value={artist.years_experience?.toString()} />
          <Item label="Categoría" value={categoryLabel(artist.main_category)} />
        </dl>
      </section>

      <section className="border border-border bg-stage p-6">
        <h3 className="mb-4 font-display text-2xl">Fotos</h3>
        {photos.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin fotos.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {photos.map((url) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={url} src={url} alt="" className="h-40 w-full object-cover" />
            ))}
          </div>
        )}
      </section>

      <section className="border border-border bg-stage p-6">
        <h3 className="mb-4 font-display text-2xl">Videos</h3>
        {(artist.videos ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin videos.</p>
        ) : (
          <ul className="space-y-2">
            {(artist.videos ?? []).map((url) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm underline decoration-primary underline-offset-4">
                  {url}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border border-border bg-stage p-6">
        <h3 className="mb-4 font-display text-2xl">Documentos</h3>
        <ul className="space-y-2 text-sm">
          {artist.cv_url ? (
            <li>
              CV:{" "}
              {docLinks.cv ? (
                <a href={docLinks.cv} target="_blank" rel="noopener noreferrer" className="underline decoration-primary underline-offset-4">
                  Descargar
                </a>
              ) : (
                "CV cargado"
              )}
            </li>
          ) : null}
          {documents.map((doc) => (
            <li key={doc.id}>
              {doc.document_type} — {doc.file_name || "archivo"}{" "}
              {docLinks[doc.id] ? (
                <a href={docLinks[doc.id]} target="_blank" rel="noopener noreferrer" className="underline decoration-primary underline-offset-4">
                  Descargar
                </a>
              ) : isDemoMode() ? (
                <span className="text-muted-foreground">(archivo de demostración)</span>
              ) : null}
            </li>
          ))}
          {!artist.cv_url && documents.length === 0 ? <li className="text-muted-foreground">Sin documentos.</li> : null}
        </ul>
      </section>

      <section className="border border-border bg-stage p-6">
        <h3 className="mb-4 font-display text-2xl">Notas internas</h3>
        <p className="mb-4 text-xs text-muted-foreground">Estas notas no son visibles para el artista.</p>
        {canEdit ? (
          <>
            <textarea
              value={noteText}
              onChange={(event) => setNoteText(event.target.value)}
              rows={3}
              className={fieldClass}
              placeholder="Escribe una nota para el equipo"
            />
            <Button className="mt-3" variant="lux" onClick={() => void addNote()}>
              Guardar nota
            </Button>
          </>
        ) : null}
        <ul className="mt-6 space-y-4">
          {notes.map((note) => (
            <li key={note.id} className="border-t border-border pt-3 text-sm">
              <p>{note.body}</p>
              <p className="mt-1 text-xs text-muted-foreground">{new Date(note.created_at).toLocaleString("es")}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-border bg-stage p-6">
        <h3 className="mb-4 font-display text-2xl">Contratos</h3>
        {canEdit ? (
          <>
            <div className="grid gap-3 md:grid-cols-2">
              <input className={fieldClass} placeholder="Tipo de contrato" value={contractForm.contract_type} onChange={(e) => setContractForm({ ...contractForm, contract_type: e.target.value })} />
              <input className={fieldClass} placeholder="Lugar" value={contractForm.place} onChange={(e) => setContractForm({ ...contractForm, place: e.target.value })} />
              <input className={fieldClass} type="date" value={contractForm.start_date} onChange={(e) => setContractForm({ ...contractForm, start_date: e.target.value })} />
              <input className={fieldClass} type="date" value={contractForm.end_date} onChange={(e) => setContractForm({ ...contractForm, end_date: e.target.value })} />
              <input className={fieldClass} type="number" min={0} value={contractForm.alert_days} onChange={(e) => setContractForm({ ...contractForm, alert_days: Number(e.target.value) })} />
              <input className={fieldClass} placeholder="Notas" value={contractForm.notes} onChange={(e) => setContractForm({ ...contractForm, notes: e.target.value })} />
            </div>
            <Button className="mt-4" variant="lux" onClick={() => void saveContract()}>
              Añadir contrato
            </Button>
          </>
        ) : null}
        <ul className="mt-6 space-y-4">
          {contracts.map((contract) => (
            <li key={contract.id} className="border-t border-border pt-4 text-sm">
              <p className="font-medium">{contract.contract_type}</p>
              <p className="text-muted-foreground">
                {contract.place || "Sin lugar"} · {contract.start_date || "—"} → {contract.end_date || "—"}
              </p>
              {contract.notes ? <p className="mt-1">{contract.notes}</p> : null}
              {canEdit ? (
              <label className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                Días de alerta
                <input
                  type="number"
                  min={0}
                  className="w-20 border border-input bg-background px-2 py-1 text-foreground"
                  value={contract.alert_days}
                  onChange={(event) => void updateAlertDays(contract, Number(event.target.value) || 0)}
                />
              </label>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">Días de alerta: {contract.alert_days}</p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Item({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
      <dd className="mt-1">{value || "—"}</dd>
    </div>
  );
}
