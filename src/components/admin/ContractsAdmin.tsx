"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAdminAccess } from "@/lib/admin-access";
import { daysUntil, isActive, isExpired, isExpiringSoon } from "@/lib/contracts";
import { DEMO_ARTISTS, DEMO_CONTRACTS, isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import { artistDisplayName, formatDateEs, type ArtistProfile, type Contract } from "@/lib/types";

type ContractRow = Contract & { artist?: ArtistProfile | null };

const emptyForm = {
  artist_id: "",
  contract_type: "",
  start_date: "",
  end_date: "",
  place: "",
  notes: "",
  alert_days: 30,
};

export function ContractsAdmin() {
  const { canEdit } = useAdminAccess();
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [artistQuery, setArtistQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    if (isDemoMode()) {
      setArtists(DEMO_ARTISTS);
      setContracts(DEMO_CONTRACTS.map((contract) => ({
        ...contract,
        artist: DEMO_ARTISTS.find((artist) => artist.id === contract.artist_id) ?? null,
      })));
      setLoading(false);
      return;
    }
    const [{ data: artistRows, error: artistError }, { data: contractRows, error: contractError }] = await Promise.all([
      supabase.from("artist_profiles").select("*").order("full_name"),
      supabase.from("contracts").select("*").order("end_date", { ascending: true }),
    ]);
    if (artistError || contractError) {
      setError(artistError?.message || contractError?.message || "No se pudieron cargar los contratos.");
      setLoading(false);
      return;
    }
    const profiles = (artistRows ?? []) as ArtistProfile[];
    setArtists(profiles);
    setContracts(((contractRows ?? []) as Contract[]).map((contract) => ({
      ...contract,
      artist: profiles.find((artist) => artist.id === contract.artist_id) ?? null,
    })));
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
  }, []);

  const matches = useMemo(() => {
    const needle = artistQuery.trim().toLowerCase();
    if (!needle) return artists.slice(0, 8);
    return artists.filter((artist) => artistDisplayName(artist).toLowerCase().includes(needle) || (artist.email ?? "").toLowerCase().includes(needle)).slice(0, 8);
  }, [artists, artistQuery]);

  const expiring = contracts.filter(isExpiringSoon);
  const expired = contracts.filter(isExpired);
  const active = contracts.filter(isActive);

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setArtistQuery("");
    setShowForm(true);
  }

  function startEdit(contract: ContractRow) {
    setEditingId(contract.id);
    setForm({
      artist_id: contract.artist_id,
      contract_type: contract.contract_type,
      start_date: contract.start_date ?? "",
      end_date: contract.end_date ?? "",
      place: contract.place ?? "",
      notes: contract.notes ?? "",
      alert_days: contract.alert_days,
    });
    setArtistQuery(contract.artist ? artistDisplayName(contract.artist) : "");
    setShowForm(true);
  }

  async function saveContract() {
    if (!form.artist_id || !form.contract_type.trim()) {
      setError("Selecciona un artista e indica el tipo de contrato.");
      return;
    }
    const payload = {
      artist_id: form.artist_id,
      contract_type: form.contract_type.trim(),
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      place: form.place || null,
      notes: form.notes || null,
      alert_days: Number(form.alert_days) || 30,
    };
    if (isDemoMode()) {
      setMessage("Contrato guardado.");
      setShowForm(false);
      return;
    }
    const result = editingId
      ? await supabase.from("contracts").update(payload).eq("id", editingId)
      : await supabase.from("contracts").insert(payload);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setMessage(editingId ? "Contrato actualizado." : "Contrato creado.");
    setShowForm(false);
    await load();
  }

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";
  if (loading) return <p className="text-sm text-muted-foreground">Cargando contratos...</p>;

  return (
    <div className="space-y-8">
      {canEdit ? (
      <div className="flex justify-end">
        <Button variant="lux" onClick={startCreate}>Crear contrato</Button>
      </div>
      ) : null}
      {canEdit && showForm ? (
        <section className="border border-border bg-stage p-6">
          <h2 className="font-display text-3xl">{editingId ? "Editar contrato" : "Crear contrato"}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="text-sm md:col-span-2">
              Artista
              <input className={`${fieldClass} mt-1`} value={artistQuery} onChange={(e) => setArtistQuery(e.target.value)} placeholder="Buscar por nombre" />
              <div className="mt-2 max-h-40 overflow-auto border border-border">
                {matches.map((artist) => (
                  <button
                    key={artist.id}
                    type="button"
                    className={`block w-full px-3 py-2 text-left text-sm ${form.artist_id === artist.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                    onClick={() => {
                      setForm({ ...form, artist_id: artist.id });
                      setArtistQuery(artistDisplayName(artist));
                    }}
                  >
                    {artistDisplayName(artist)}
                  </button>
                ))}
              </div>
            </label>
            <label className="text-sm">Tipo de contrato<input className={`${fieldClass} mt-1`} value={form.contract_type} onChange={(e) => setForm({ ...form, contract_type: e.target.value })} /></label>
            <label className="text-sm">Lugar<input className={`${fieldClass} mt-1`} value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} /></label>
            <label className="text-sm">Fecha de inicio<input className={`${fieldClass} mt-1`} type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} /></label>
            <label className="text-sm">Fecha de fin<input className={`${fieldClass} mt-1`} type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} /></label>
            <label className="text-sm">Días de alerta<input className={`${fieldClass} mt-1`} type="number" min={0} value={form.alert_days} onChange={(e) => setForm({ ...form, alert_days: Number(e.target.value) })} /></label>
            <label className="text-sm">Notas<input className={`${fieldClass} mt-1`} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          </div>
          <div className="mt-4 flex gap-3">
            <Button variant="lux" onClick={() => void saveContract()}>Guardar contrato</Button>
            <Button variant="luxOutline" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </section>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-success">{message}</p> : null}
      <ContractTable title="Contratos por vencer" rows={expiring} empty="No hay contratos dentro del plazo de alerta." onEdit={canEdit ? startEdit : undefined} badge={expiring.length} />
      <ContractTable title="Contratos vencidos" rows={expired} empty="No hay contratos vencidos." onEdit={canEdit ? startEdit : undefined} />
      <ContractTable title="Contratos activos" rows={active} empty="No hay contratos activos." onEdit={canEdit ? startEdit : undefined} />
    </div>
  );
}

function ContractTable({
  title,
  rows,
  empty,
  onEdit,
  badge,
}: {
  title: string;
  rows: ContractRow[];
  empty: string;
  onEdit?: (contract: ContractRow) => void;
  badge?: number;
}) {
  return (
    <section>
      <div className="mb-4 flex items-center gap-3">
        <h2 className="font-display text-3xl">{title}</h2>
        {typeof badge === "number" ? <span className="bg-primary px-2 py-0.5 text-xs text-primary-foreground">{badge}</span> : null}
      </div>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : (
        <div className="overflow-x-auto border border-border">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-stage text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-normal">Artista</th>
                <th className="px-4 py-3 font-normal">Tipo</th>
                <th className="px-4 py-3 font-normal">Lugar</th>
                <th className="px-4 py-3 font-normal">Inicio</th>
                <th className="px-4 py-3 font-normal">Fin</th>
                <th className="px-4 py-3 font-normal">Alerta</th>
                <th className="px-4 py-3 font-normal"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const days = daysUntil(row.end_date);
                return (
                  <tr key={`${title}-${row.id}`} className="border-t border-border">
                    <td className="px-4 py-3">{row.artist ? <Link href={`/admin/artistas/${row.artist.id}`} className="hover:text-primary">{artistDisplayName(row.artist)}</Link> : "—"}</td>
                    <td className="px-4 py-3">{row.contract_type}</td>
                    <td className="px-4 py-3">{row.place || "—"}</td>
                    <td className="px-4 py-3">{formatDateEs(row.start_date) || "—"}</td>
                    <td className="px-4 py-3">{formatDateEs(row.end_date) || "—"}</td>
                    <td className="px-4 py-3">{days === null ? "—" : days < 0 ? `Venció hace ${Math.abs(days)} días` : `${days} días`}</td>
                    <td className="px-4 py-3">{onEdit ? <button type="button" className="text-xs uppercase tracking-[0.16em] text-gold" onClick={() => onEdit(row)}>Editar</button> : null}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
