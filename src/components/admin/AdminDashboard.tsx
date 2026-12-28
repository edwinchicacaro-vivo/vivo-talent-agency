"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DEMO_ARTISTS, DEMO_CONTRACTS, DEMO_INTERESTS, DEMO_OFFERS, isDemoMode } from "@/lib/demo";
import { daysUntil, isActive, isExpired, isExpiringSoon } from "@/lib/contracts";
import { supabase } from "@/lib/supabase/client";
import { useLang } from "@/i18n/lang";
import {
  artistDisplayName,
  categoryLabel,
  formatDateEs,
  type ArtistProfile,
  type Contract,
  type Offer,
  type OfferInterest,
} from "@/lib/types";

type ContractRow = Contract & { artist?: ArtistProfile | null };

function isOfferOpen(offer: Offer) {
  if (!offer.deadline) return true;
  const days = daysUntil(offer.deadline);
  return days !== null && days >= 0;
}

export function AdminDashboard() {
  const { tr } = useLang();
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [interests, setInterests] = useState<OfferInterest[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (isDemoMode()) {
        if (cancelled) return;
        setArtists(DEMO_ARTISTS);
        setContracts(
          DEMO_CONTRACTS.map((contract) => ({
            ...contract,
            artist: DEMO_ARTISTS.find((artist) => artist.id === contract.artist_id) ?? null,
          })),
        );
        setOffers(DEMO_OFFERS);
        setInterests(DEMO_INTERESTS);
        setLoading(false);
        return;
      }
      const [
        { data: artistRows, error: artistError },
        { data: contractRows, error: contractError },
        { data: offerRows, error: offerError },
        { data: interestRows, error: interestError },
      ] = await Promise.all([
        supabase.from("artist_profiles").select("*"),
        supabase.from("contracts").select("*"),
        supabase.from("offers").select("*").order("deadline", { ascending: true }),
        supabase.from("offer_interests").select("*"),
      ]);
      if (cancelled) return;
      if (artistError || contractError || offerError || interestError) {
        setError(artistError?.message || contractError?.message || offerError?.message || interestError?.message || "No se pudieron cargar los datos.");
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
      setOffers((offerRows ?? []) as Offer[]);
      setInterests((interestRows ?? []) as OfferInterest[]);
      setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const waitingReview = artists.filter((artist) => artist.status === "nuevo" || artist.status === "en_revision").length;
  // En contrato: status En contrato, or an active contract today.
  const inContract = useMemo(() => {
    const activeIds = new Set(contracts.filter(isActive).map((contract) => contract.artist_id));
    return artists.filter((artist) => artist.status === "en_contrato" || activeIds.has(artist.id)).length;
  }, [artists, contracts]);
  const openOffers = offers.filter(isOfferOpen);

  const alertRows = useMemo(() => {
    const soon = contracts
      .filter(isExpiringSoon)
      .sort((a, b) => (a.end_date || "").localeCompare(b.end_date || ""))
      .slice(0, 5);
    const expired = contracts
      .filter(isExpired)
      .sort((a, b) => (b.end_date || "").localeCompare(a.end_date || ""));
    return [...soon, ...expired];
  }, [contracts]);

  if (loading) return <p className="text-sm text-muted-foreground">{tr("Cargando panel...", "Loading panel...")}</p>;
  if (error) {
    return (
      <p className="border border-destructive/40 bg-stage p-4 text-sm text-destructive">
        {error}
      </p>
    );
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-4 font-display text-3xl">{tr("Números clave", "Key figures")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label={tr("Total de artistas", "Total artists")} value={artists.length} href="/admin/artistas" />
          <Stat label={tr("Esperando revisión", "Awaiting review")} value={waitingReview} href="/admin/artistas?filtro=revision" />
          <Stat label={tr("En contrato", "Under contract")} value={inContract} href="/admin/artistas?filtro=en_contrato" />
          <Stat label={tr("Convocatorias abiertas", "Open calls")} value={openOffers.length} href="/admin/ofertas" />
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-3xl">{tr("Alertas de contratos", "Contract alerts")}</h2>
          <Link href="/admin/contratos" className="text-sm text-gold hover:underline">
            {tr("Ver todos los contratos", "See all contracts")}
          </Link>
        </div>
        {alertRows.length === 0 ? (
          <p className="border border-border bg-stage p-5 text-sm text-muted-foreground">
            {tr("No hay contratos por vencer ni vencidos. Todo está al día.", "There are no expiring or expired contracts. Everything is up to date.")}
          </p>
        ) : (
          <ul className="divide-y divide-border border border-border">
            {alertRows.map((row) => {
              const days = daysUntil(row.end_date);
              const expired = days !== null && days < 0;
              return (
                <li key={row.id} className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {row.artist ? (
                      <Link href={`/admin/artistas/${row.artist.id}`} className="hover:text-primary">
                        {artistDisplayName(row.artist)}
                      </Link>
                    ) : (
                      <span>—</span>
                    )}
                    <p className="text-xs text-muted-foreground">{row.place || tr("Sin lugar", "No place")}</p>
                  </div>
                  <div className="sm:text-right">
                    <p>{formatDateEs(row.end_date) || "—"}</p>
                    <p className={expired ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                      {expired ? tr("Vencido", "Expired") : tr(`${days} días`, `${days} days`)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-display text-3xl">{tr("Convocatorias abiertas", "Open calls")}</h2>
        {openOffers.length === 0 ? (
          <p className="border border-border bg-stage p-5 text-sm text-muted-foreground">
            {tr("No hay convocatorias abiertas en este momento.", "There are no open calls right now.")}
          </p>
        ) : (
          <ul className="divide-y divide-border border border-border">
            {openOffers.map((offer) => {
              const interested = interests.filter((item) => item.offer_id === offer.id).length;
              return (
                <li key={offer.id}>
                  <Link href={`/admin/ofertas#offer-${offer.id}`} className="flex flex-col gap-1 px-4 py-3 text-sm hover:bg-stage sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                        {offer.category_filter ? categoryLabel(offer.category_filter) : tr("Todas las categorías", "All categories")}
                      </p>
                      <p>{offer.title}</p>
                    </div>
                    <div className="sm:text-right">
                      <p>{offer.deadline ? formatDateEs(offer.deadline) : tr("Sin fecha de cierre", "No closing date")}</p>
                      <p className="text-xs text-muted-foreground">
                        {interested} {interested === 1 ? tr("interesado", "interested") : tr("interesados", "interested")}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="border border-border bg-stage p-6 transition-colors hover:border-primary">
      <p className="eyebrow">{label}</p>
      <p className="mt-3 font-sans text-5xl font-light tracking-tight">{value}</p>
    </Link>
  );
}
