"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAdminAccess } from "@/lib/admin-access";
import { DEMO_ARTISTS, DEMO_CONTRACTS, isDemoMode } from "@/lib/demo";
import { isActive } from "@/lib/contracts";
import { artistSearchText, foldSearch, languageValues, specialtyLabels } from "@/lib/artist-ficha";
import { demoAcceptedGroupTypes, demoGroupContacts } from "@/lib/demo-groups";
import { groupBadge, type GroupType } from "@/lib/groups";
import { signedFileUrl } from "@/lib/storage";
import { supabase } from "@/lib/supabase/client";
import {
  ARTIST_CATEGORIES,
  ARTIST_STATUSES,
  ARTIST_STATUS_LABELS,
  artistDisplayName,
  legalName,
  categoryLabel,
  formatDateEs,
  statusLabel,
  type ArtistProfile,
  type Contract,
} from "@/lib/types";

export function ArtistDirectory() {
  const { canEdit } = useAdminAccess();
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [place, setPlace] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [language, setLanguage] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [groupTypes, setGroupTypes] = useState<Record<string, GroupType>>({});
  const [groupContacts, setGroupContacts] = useState<Record<string, string>>({});
  const searchParams = useSearchParams();
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const specialFilter = searchParams.get("filtro") || "";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (isDemoMode()) {
        setArtists(DEMO_ARTISTS);
        setContracts(DEMO_CONTRACTS);
        setThumbs(Object.fromEntries(DEMO_ARTISTS.map((artist) => [artist.id, artist.photos?.[0] || ""])));
        setGroupTypes(Object.fromEntries(demoAcceptedGroupTypes()));
        setGroupContacts(Object.fromEntries(demoGroupContacts()));
        setLoading(false);
        return;
      }
      const [{ data, error: artistError }, { data: contractRows }] = await Promise.all([
        supabase.from("artist_profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("contracts").select("*"),
      ]);
      if (artistError) {
        setError(artistError.message);
        setLoading(false);
        return;
      }
      const profiles = (data ?? []) as ArtistProfile[];
      setArtists(profiles);
      setContracts((contractRows ?? []) as Contract[]);
      const entries = await Promise.all(
        profiles.map(async (artist) => {
          const first = artist.photos?.[0];
          const url = first ? await signedFileUrl("artist-photos", first) : null;
          return [artist.id, url || ""] as const;
        }),
      );
      setThumbs(Object.fromEntries(entries));
      const [{ data: groupRows }, { data: memberRows }] = await Promise.all([
        supabase.from("artist_groups").select("id, type"),
        supabase.from("group_members").select("group_id, artist_id, status, is_leader").eq("status", "accepted"),
      ]);
      const typeByGroup = new Map(((groupRows ?? []) as { id: string; type: GroupType }[]).map((group) => [group.id, group.type]));
      const nextTypes: Record<string, GroupType> = {};
      const leaderByGroup = new Map<string, string>();
      for (const member of (memberRows ?? []) as { group_id: string; artist_id: string | null; is_leader?: boolean }[]) {
        const type = typeByGroup.get(member.group_id);
        if (member.artist_id && type) nextTypes[member.artist_id] = type;
        if (member.is_leader && member.artist_id) {
          const leader = profiles.find((artist) => artist.id === member.artist_id);
          if (leader) leaderByGroup.set(member.group_id, legalName(leader) || leader.email || "Contacto");
        }
      }
      const nextContacts: Record<string, string> = {};
      for (const member of (memberRows ?? []) as { group_id: string; artist_id: string | null }[]) {
        const contact = leaderByGroup.get(member.group_id);
        if (member.artist_id && contact) nextContacts[member.artist_id] = contact;
      }
      setGroupTypes(nextTypes);
      setGroupContacts(nextContacts);
      setLoading(false);
    }
    void load();
  }, []);

  const places = useMemo(() => {
    const values = new Set<string>();
    for (const artist of artists) {
      if (artist.address_city) values.add(artist.address_city);
      if (artist.address_country) values.add(artist.address_country);
    }
    return Array.from(values).sort();
  }, [artists]);

  const specialties = useMemo(() => {
    const values = new Set<string>();
    for (const artist of artists) {
      for (const item of specialtyLabels(artist)) values.add(item);
    }
    return Array.from(values).sort();
  }, [artists]);

  const languages = useMemo(() => {
    const values = new Set<string>();
    for (const artist of artists) {
      for (const item of languageValues(artist)) values.add(item);
    }
    return Array.from(values).sort();
  }, [artists]);

  const filtered = useMemo(() => {
    const needle = foldSearch(query.trim());
    return artists.filter((artist) => {
      if (needle && !artistSearchText(artist).includes(needle)) return false;
      if (category && artist.main_category !== category) return false;
      if (status && artist.status !== status) return false;
      if (specialFilter === "revision" && artist.status !== "nuevo" && artist.status !== "en_revision") return false;
      if (specialFilter === "en_contrato") {
        const active = contracts.some((contract) => contract.artist_id === artist.id && isActive(contract));
        if (artist.status !== "en_contrato" && !active) return false;
      }
      if (place && artist.address_city !== place && artist.address_country !== place) return false;
      if (specialty && !specialtyLabels(artist).includes(specialty)) return false;
      if (language && !languageValues(artist).includes(language)) return false;
      if (groupFilter === "vinculados" && !groupTypes[artist.id]) return false;
      if (groupFilter === "pareja" && groupTypes[artist.id] !== "pareja") return false;
      if (groupFilter === "grupo" && groupTypes[artist.id] !== "grupo") return false;
      return true;
    });
  }, [artists, contracts, query, category, status, place, specialty, language, specialFilter, groupFilter, groupTypes]);

  function contractEnd(artistId: string) {
    const dates = contracts
      .filter((contract) => contract.artist_id === artistId && contract.end_date)
      .map((contract) => contract.end_date as string)
      .sort();
    return formatDateEs(dates.at(-1)) ?? "—";
  }

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";
  const nuevoCount = artists.filter((artist) => artist.status === "nuevo").length;
  const reviewCount = artists.filter((artist) => artist.status === "en_revision").length;

  if (loading) return <p className="text-sm text-muted-foreground">Cargando artistas...</p>;
  if (error) return <p className="text-sm text-destructive">{error}</p>;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Nuevo" value={nuevoCount} />
          <Stat label="En revisión" value={reviewCount} />
          {ARTIST_CATEGORIES.map((item) => (
            <Stat key={item.value} label={item.label} value={artists.filter((artist) => artist.main_category === item.value).length} />
          ))}
        </div>
        {canEdit ? (
          <Button asChild variant="lux">
            <Link href="/admin/artistas/nuevo">Agregar artista</Link>
          </Button>
        ) : null}
      </div>
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre o correo"
          className={fieldClass}
        />
        <select value={category} onChange={(event) => setCategory(event.target.value)} className={fieldClass}>
          <option value="">Todas las categorías</option>
          {ARTIST_CATEGORIES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <select value={place} onChange={(event) => setPlace(event.target.value)} className={fieldClass}>
          <option value="">Ciudad o país</option>
          {places.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className={fieldClass}>
          <option value="">Todos los estados</option>
          {ARTIST_STATUSES.map((item) => (
            <option key={item} value={item}>
              {ARTIST_STATUS_LABELS[item]}
            </option>
          ))}
        </select>
        <select value={specialty} onChange={(event) => setSpecialty(event.target.value)} className={fieldClass}>
          <option value="">Especialidad o estilo</option>
          {specialties.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select value={language} onChange={(event) => setLanguage(event.target.value)} className={fieldClass}>
          <option value="">Idioma</option>
          {languages.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)} className={fieldClass}>
          <option value="">Parejas y grupos</option>
          <option value="vinculados">Parejas y grupos</option>
          <option value="pareja">Solo parejas</option>
          <option value="grupo">Solo grupos</option>
        </select>
      </div>

      <div className="overflow-x-auto border border-border">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-stage text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-normal">Foto</th>
              <th className="px-4 py-3 font-normal">Nombre</th>
              <th className="px-4 py-3 font-normal">Categoría</th>
              <th className="px-4 py-3 font-normal">Ciudad</th>
              <th className="px-4 py-3 font-normal">Estado</th>
              <th className="px-4 py-3 font-normal">Fin de contrato</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((artist) => (
              <tr key={artist.id} className="border-t border-border">
                <td className="px-4 py-3">
                  <Link href={`/admin/artistas/${artist.id}`} aria-label={legalName(artist) || artistDisplayName(artist)}>
                    {thumbs[artist.id] ? (
                      // Signed or demo URLs; keep a plain img for remote storage hosts.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumbs[artist.id]} alt="" className="h-14 w-14 object-cover" />
                    ) : (
                      <div className="h-14 w-14 bg-muted" />
                    )}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/artistas/${artist.id}`} className="hover:text-primary">
                    {legalName(artist) || artistDisplayName(artist)}
                  </Link>
                  {artist.artistic_name ? <p className="text-xs text-muted-foreground">{artist.artistic_name}</p> : null}
                  {groupTypes[artist.id] ? (
                    <span className="mt-1 inline-block border border-primary px-2 py-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-primary">
                      {groupBadge(groupTypes[artist.id])}
                    </span>
                  ) : null}
                  {groupContacts[artist.id] ? <p className="text-xs text-muted-foreground">Contacto: {groupContacts[artist.id]}</p> : null}
                  <p className="text-xs text-muted-foreground">{artist.email}</p>
                </td>
                <td className="px-4 py-3">{categoryLabel(artist.main_category)}</td>
                <td className="px-4 py-3">
                  {[artist.address_city, artist.address_country].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="px-4 py-3">{statusLabel(artist.status)}</td>
                <td className="px-4 py-3">{contractEnd(artist.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? <p className="p-6 text-sm text-muted-foreground">No hay artistas con esos filtros.</p> : null}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-border bg-stage px-4 py-3">
      <p className="text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-1 font-sans text-2xl font-light">{value}</p>
    </div>
  );
}
