"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DEMO_ARTISTS, DEMO_CONTRACTS, isDemoMode } from "@/lib/demo";
import { daysUntil, isExpired, isExpiringSoon } from "@/lib/contracts";
import { supabase } from "@/lib/supabase/client";
import { artistDisplayName, type ArtistProfile, type Contract } from "@/lib/types";

type ContractRow = Contract & { artist?: ArtistProfile | null };

export function AdminDashboard({ contractsOnly = false }: { contractsOnly?: boolean }) {
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (isDemoMode()) {
        setArtists(DEMO_ARTISTS);
        setContracts(
          DEMO_CONTRACTS.map((contract) => ({
            ...contract,
            artist: DEMO_ARTISTS.find((artist) => artist.id === contract.artist_id) ?? null,
          })),
        );
        setLoading(false);
        return;
      }
      const [{ data: artistRows, error: artistError }, { data: contractRows, error: contractError }] = await Promise.all([
        supabase.from("artist_profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("contracts").select("*").order("end_date", { ascending: true }),
      ]);
      if (artistError || contractError) {
        setError(artistError?.message || contractError?.message || "No se pudieron cargar los datos.");
        setLoading(false);
        return;
      }
      const profiles = (artistRows ?? []) as ArtistProfile[];
      setArtists(profiles);
      setContracts(
        ((contractRows ?? []) as Contract[]).map((contract) => ({
          ...contract,
          artist: profiles.find((artist) => artist.id === contract.artist_id) ?? null,
        })),
      );
      setLoading(false);
    }
    void load();
  }, []);

  const expiring = useMemo(() => contracts.filter(isExpiringSoon), [contracts]);
  const expired = useMemo(() => contracts.filter(isExpired), [contracts]);

  if (loading) return <p className="text-sm text-muted-foreground">Cargando panel...</p>;
  if (error) {
    return (
      <p className="border border-destructive/40 bg-stage p-4 text-sm text-destructive">
        {error}. Si acabas de desplegar, aplica las migraciones de Supabase y recarga.
      </p>
    );
  }

  return (
    <div className="space-y-10">
      {!contractsOnly ? (
        <section className="grid gap-4 sm:grid-cols-3">
          <Stat label="Artistas" value={String(artists.length)} href="/admin/artistas" />
          <Stat label="Contratos por vencer" value={String(expiring.length)} href="/admin/contratos" badge />
          <Stat label="Contratos vencidos" value={String(expired.length)} href="/admin/contratos" />
        </section>
      ) : null}

      <ContractList
        title="Contratos por vencer"
        empty="No hay contratos dentro del plazo de alerta."
        rows={expiring}
        badge={expiring.length}
      />
      <ContractList title="Contratos vencidos" empty="No hay contratos vencidos." rows={expired} />
    </div>
  );
}

function Stat({
  label,
  value,
  href,
  badge = false,
}: {
  label: string;
  value: string;
  href: string;
  badge?: boolean;
}) {
  return (
    <Link href={href} className="border border-border bg-stage p-6 transition-colors hover:border-primary">
      <p className="eyebrow">{label}</p>
      <p className="mt-3 flex items-center gap-3 font-sans text-5xl font-light tracking-tight">
        {value}
        {badge && Number(value) > 0 ? (
          <span className="bg-primary px-2 py-1 text-[0.65rem] uppercase tracking-[0.16em] text-primary-foreground">
            Alerta
          </span>
        ) : null}
      </p>
    </Link>
  );
}

function ContractList({
  title,
  empty,
  rows,
  badge,
}: {
  title: string;
  empty: string;
  rows: ContractRow[];
  badge?: number;
}) {
  return (
    <section>
      <div className="mb-4 flex items-center gap-3">
        <h2 className="font-display text-3xl">{title}</h2>
        {typeof badge === "number" ? (
          <span className="bg-primary px-2 py-0.5 text-xs text-primary-foreground">{badge}</span>
        ) : null}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="overflow-x-auto border border-border">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-stage text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-normal">Artista</th>
                <th className="px-4 py-3 font-normal">Tipo</th>
                <th className="px-4 py-3 font-normal">Lugar</th>
                <th className="px-4 py-3 font-normal">Fin</th>
                <th className="px-4 py-3 font-normal">Alerta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const days = daysUntil(row.end_date);
                return (
                  <tr key={row.id} className="border-t border-border">
                    <td className="px-4 py-3">
                      {row.artist ? (
                        <Link href={`/admin/artistas/${row.artist.id}`} className="hover:text-primary">
                          {artistDisplayName(row.artist)}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3">{row.contract_type}</td>
                    <td className="px-4 py-3">{row.place || "—"}</td>
                    <td className="px-4 py-3">{row.end_date || "—"}</td>
                    <td className="px-4 py-3">
                      {days === null ? "—" : days < 0 ? `Venció hace ${Math.abs(days)} días` : `${days} días`}
                    </td>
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
