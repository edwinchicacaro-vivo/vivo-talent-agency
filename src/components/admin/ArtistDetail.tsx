"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/artist/DatePicker";
import { ProfileView } from "@/components/artist/ProfileView";
import { HiddenFieldsPanel } from "@/components/artist/HiddenFieldsPanel";
import { DEFAULT_FORM_CONFIG, type ArtistFormConfig } from "@/lib/artist-form-config";
import { loadArtistFormConfig } from "@/lib/artist-form-store";
import { GroupSummary } from "@/components/artist/GroupPanel";
import { demoAdminGroup, demoLinkArtists, demoRenameGroup, demoTransferLeader, demoUnlinkMember } from "@/lib/demo-groups";
import type { GroupMembership, GroupType } from "@/lib/groups";
import { useAdminAccess } from "@/lib/admin-access";
import {
  DEMO_ARTISTS,
  DEMO_CONTRACTS,
  DEMO_DOCUMENTS,
  DEMO_NOTES,
  isDemoMode,
} from "@/lib/demo";
import { fileLabel, formatFileSize, normalizeProfile, orderedPhotos } from "@/lib/artist-ficha";
import { removeStoredFile, signedFileUrl, signedFileUrls } from "@/lib/storage";
import { supabase } from "@/lib/supabase/client";
import {
  ARTIST_STATUSES,
  ARTIST_STATUS_LABELS,
  categoryLabel,
  legalName,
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
  const { canEdit, isSuperadmin } = useAdminAccess();
  const params = useParams<{ id: string }>();
  const artistId = params.id;
  const router = useRouter();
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
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [formConfig, setFormConfig] = useState<ArtistFormConfig>(DEFAULT_FORM_CONFIG);
  const [group, setGroup] = useState<GroupMembership | null>(null);
  const [roster, setRoster] = useState<ArtistProfile[]>([]);
  const [linkType, setLinkType] = useState<GroupType>("pareja");
  const [linkIds, setLinkIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!deleteOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDeleteOpen(false);
        setDeleteConfirm("");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteOpen]);

  async function load() {
    if (isDemoMode()) {
      const found = DEMO_ARTISTS.find((item) => item.id === artistId) ?? null;
      setArtist(found ? normalizeProfile(found) : null);
      setPhotos(found ? orderedPhotos(normalizeProfile(found)) : []);
      setDocuments(DEMO_DOCUMENTS.filter((item) => item.artist_id === artistId));
      setNotes(DEMO_NOTES.filter((item) => item.artist_id === artistId));
      setContracts(DEMO_CONTRACTS.filter((item) => item.artist_id === artistId));
      setRoster(DEMO_ARTISTS);
      setGroup(demoAdminGroup(artistId));
      setDocLinks(found?.cv_url ? { cv: "/demo/cv-lucia.pdf" } : {});
      setFormConfig(await loadArtistFormConfig());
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
    const nextArtist = normalizeProfile(profile as ArtistProfile);
    setArtist(nextArtist);
    const signedPhotos = (await signedFileUrls("artist-photos", orderedPhotos(nextArtist))).filter(Boolean) as string[];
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
    const [{ data: groupData }, { data: rosterRows }] = await Promise.all([
      supabase.rpc("admin_artist_group", { p_artist_id: artistId }),
      supabase.from("artist_profiles").select("id, first_name, last_name, full_name, artistic_name, email").order("full_name"),
    ]);
    setGroup((groupData as GroupMembership | null) ?? null);
    setRoster((rosterRows ?? []) as ArtistProfile[]);
    setNotes((noteRows ?? []) as AdminNote[]);
    setContracts((contractRows ?? []) as Contract[]);
    setFormConfig(await loadArtistFormConfig());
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

  async function deleteArtist() {
    if (!artist || !isSuperadmin) return;
    setDeleting(true);
    setError("");
    if (isDemoMode()) {
      router.push("/admin/artistas");
      return;
    }
    const photoPaths = artist.photos ?? [];
    const documentPaths = documents.map((doc) => doc.file_url).filter((value): value is string => Boolean(value));
    try {
      for (const path of photoPaths) await removeStoredFile("artist-photos", path);
      if (artist.cv_url) await removeStoredFile("artist-documents", artist.cv_url);
      for (const path of documentPaths) await removeStoredFile("artist-documents", path);
      const { error: deleteError } = await supabase.rpc("delete_artist_permanently", { p_artist_id: artist.id });
      if (deleteError) throw new Error(deleteError.message);
      router.push("/admin/artistas");
    } catch (deleteFailure) {
      setError(deleteFailure instanceof Error ? deleteFailure.message : "No se pudo eliminar el artista.");
      setDeleting(false);
    }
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
          <p className="mt-2 text-sm text-muted-foreground">{artist.email}</p>
        </div>
        {canEdit ? (
          <a href={`/admin/artistas/${artist.id}/editar`} className="border border-primary px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] text-primary">
            Editar ficha
          </a>
        ) : null}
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

      <ProfileView
        profile={artist}
        photos={photos}
        documents={documents}
        cvHref={docLinks.cv}
        formConfig={formConfig}
      />

      <HiddenFieldsPanel profile={artist} config={formConfig} />

      <section className="border border-border bg-stage p-6">
        <h3 className="mb-4 font-display text-2xl">Pareja / Grupo</h3>
        {group ? (
          <div className="space-y-4">
            <GroupSummary
              membership={group}
              selfId={artist.id}
              memberHref={(id) => `/admin/artistas/${id}`}
              canTransfer={canEdit}
              onTransfer={canEdit ? (memberId) => {
                void (async () => {
                  if (isDemoMode()) {
                    demoTransferLeader(memberId);
                    setGroup(demoAdminGroup(artist.id));
                    return;
                  }
                  const { error: transferError } = await supabase.rpc("transfer_group_leadership", { p_member_id: memberId });
                  if (transferError) setError(transferError.message);
                  else await load();
                })();
              } : undefined}
            />
            {canEdit ? (
              <div className="flex flex-wrap items-end gap-3">
                <label className="text-sm">
                  Nombre
                  <input className={`${fieldClass} mt-1`} value={groupName} onChange={(event) => setGroupName(event.target.value)} placeholder={group.name ?? ""} />
                </label>
                <Button
                  variant="luxOutline"
                  onClick={() => {
                    void (async () => {
                      if (isDemoMode()) {
                        demoRenameGroup(group.group_id, groupName);
                        setGroup(demoAdminGroup(artist.id));
                        return;
                      }
                      const { error: renameError } = await supabase.rpc("admin_rename_group", { p_group_id: group.group_id, p_name: groupName });
                      if (renameError) setError(renameError.message);
                      else await load();
                    })();
                  }}
                >
                  Guardar nombre
                </Button>
                {group.members.filter((member) => member.artist_id !== artist.id).map((member) => (
                  <Button
                    key={member.member_id}
                    variant="luxOutline"
                    onClick={() => {
                      void (async () => {
                        if (isDemoMode()) {
                          demoUnlinkMember(member.member_id);
                          setGroup(demoAdminGroup(artist.id));
                          return;
                        }
                        const { error: unlinkError } = await supabase.rpc("admin_unlink_member", { p_member_id: member.member_id });
                        if (unlinkError) setError(unlinkError.message);
                        else await load();
                      })();
                    }}
                  >
                    Desvincular {member.name}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Este artista no tiene pareja ni grupo.</p>
        )}
        {canEdit && !group ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="text-sm">
              Tipo
              <select className={`${fieldClass} mt-1`} value={linkType} onChange={(event) => setLinkType(event.target.value as GroupType)}>
                <option value="pareja">Pareja</option>
                <option value="grupo">Grupo</option>
              </select>
            </label>
            <label className="text-sm">
              Nombre del grupo
              <input className={`${fieldClass} mt-1`} value={groupName} onChange={(event) => setGroupName(event.target.value)} />
            </label>
            <label className="text-sm md:col-span-2">
              Vincular con
              <select
                multiple
                className={`${fieldClass} mt-1 min-h-28`}
                value={linkIds}
                onChange={(event) => setLinkIds(Array.from(event.target.selectedOptions).map((option) => option.value))}
              >
                {roster.filter((item) => item.id !== artist.id).map((item) => (
                  <option key={item.id} value={item.id}>{legalName(item) || item.email}</option>
                ))}
              </select>
            </label>
            <Button
              variant="lux"
              onClick={() => {
                void (async () => {
                  const ids = [artist.id, ...linkIds];
                  try {
                    if (isDemoMode()) {
                      setGroup(demoLinkArtists(ids, linkType, groupName));
                      return;
                    }
                    const { error: linkError } = await supabase.rpc("admin_link_artists", { p_artist_ids: ids, p_type: linkType, p_name: groupName });
                    if (linkError) setError(linkError.message);
                    else await load();
                  } catch (linkFailure) {
                    setError(linkFailure instanceof Error ? linkFailure.message : "No se pudo vincular.");
                  }
                })();
              }}
            >
              Vincular sin aceptación
            </Button>
          </div>
        ) : null}
      </section>

      <section className="border border-border bg-stage p-6">
        <h3 className="mb-4 font-display text-2xl">Documentos</h3>
        <ul className="space-y-2 text-sm">
          {artist.cv_url ? (
            <li>
              CV — {fileLabel(artist.cv_url)}{" "}
              {docLinks.cv ? (
                <a href={docLinks.cv} target="_blank" rel="noopener noreferrer" className="underline decoration-primary underline-offset-4">
                  Ver
                </a>
              ) : (
                "CV cargado"
              )}
            </li>
          ) : null}
          {documents.map((doc) => (
            <li key={doc.id}>
              {documentLabel(doc.document_type)}{doc.description ? ` · ${doc.description}` : ""} — {doc.file_name || "archivo"}
              {doc.file_size ? ` · ${formatFileSize(doc.file_size)}` : ""}{" "}
              {docLinks[doc.id] ? (
                <a href={docLinks[doc.id]} target="_blank" rel="noopener noreferrer" className="underline decoration-primary underline-offset-4">
                  Ver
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
              <DatePicker label="Fecha de inicio" value={contractForm.start_date} onChange={(value) => setContractForm({ ...contractForm, start_date: value })} className={fieldClass} />
              <DatePicker label="Fecha de fin" value={contractForm.end_date} onChange={(value) => setContractForm({ ...contractForm, end_date: value })} className={fieldClass} />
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

      {isSuperadmin ? (
        <section className="border border-destructive/50 bg-stage p-6">
          <h3 className="font-display text-2xl text-destructive">Eliminar artista definitivamente</h3>
          <p className="mt-3 text-sm text-muted-foreground">
            Esta acción borra el perfil, las fotos, los documentos, las notas, los contratos y los intereses en ofertas. No se puede deshacer.
          </p>
          <Button className="mt-4" variant="luxOutline" onClick={() => setDeleteOpen(true)}>
            Eliminar artista definitivamente
          </Button>
        </section>
      ) : null}

      {deleteOpen && artist ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4">
          <div className="w-full max-w-lg border border-border bg-stage p-6">
            <h3 className="font-display text-2xl">Confirmar eliminación</h3>
            <p className="mt-3 text-sm leading-relaxed">
              Se eliminarán el perfil, las fotos, los documentos, las notas, los contratos y los intereses en ofertas de {legalName(artist) || artist.artistic_name || "este artista"}. Esta acción no se puede deshacer.
            </p>
            <label className="mt-4 block text-sm">
              Escribe el nombre del artista o ELIMINAR
              <input className={`${fieldClass} mt-1`} value={deleteConfirm} onChange={(event) => setDeleteConfirm(event.target.value)} />
            </label>
            <div className="mt-5 flex gap-3">
              <Button variant="luxOutline" onClick={() => { setDeleteOpen(false); setDeleteConfirm(""); }}>Cancelar</Button>
              <Button
                variant="lux"
                disabled={deleting || (deleteConfirm.trim() !== "ELIMINAR" && deleteConfirm.trim() !== (legalName(artist) || ""))}
                onClick={() => void deleteArtist()}
              >
                {deleting ? "Eliminando..." : "Eliminar definitivamente"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function documentLabel(type: string) {
  if (type === "cedula") return "Cédula / Documento de identidad · Frente";
  if (type === "cedula_reverso") return "Cédula / Documento de identidad · Reverso";
  if (type === "pasaporte") return "Pasaporte";
  if (type === "examen_medico") return "Examen médico";
  if (type === "visa") return "Visa";
  if (type === "certificado") return "Certificado";
  if (type === "diploma") return "Diploma";
  if (type === "otro") return "Otro";
  return type;
}

