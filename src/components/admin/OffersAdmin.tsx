"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAdminAccess } from "@/lib/admin-access";
import { DatePicker } from "@/components/artist/DatePicker";
import { OfferDetails } from "@/components/offers/OfferDetails";
import { DEMO_ARTISTS, DEMO_INTERESTS, DEMO_OFFERS, isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import { prepareUpload } from "@/lib/uploads";
import {
  ARTIST_CATEGORIES,
  artistDisplayName,
  type ArtistProfile,
  type Offer,
  type OfferInterest,
} from "@/lib/types";

const emptyForm = {
  category_filter: "",
  title: "",
  place: "",
  contract_start_date: "",
  contract_end_date: "",
  event_date: "",
  deadline: "",
  salary: "",
  description: "",
};

export function OffersAdmin() {
  const { canEdit } = useAdminAccess();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [interests, setInterests] = useState<OfferInterest[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  async function load() {
    if (isDemoMode()) {
      setOffers(DEMO_OFFERS);
      setArtists(DEMO_ARTISTS);
      setInterests(DEMO_INTERESTS);
      setEmailConfigured(false);
      return;
    }
    const [{ data: offerRows, error: offerError }, { data: artistRows }, { data: interestRows }] = await Promise.all([
      supabase.from("offers").select("*").order("created_at", { ascending: false }),
      supabase.from("artist_profiles").select("*"),
      supabase.from("offer_interests").select("*"),
    ]);
    if (offerError) {
      setError(offerError.message);
      return;
    }
    setOffers((offerRows ?? []) as Offer[]);
    setArtists((artistRows ?? []) as ArtistProfile[]);
    setInterests((interestRows ?? []) as OfferInterest[]);
    const status = await fetch("/api/admin/offers/notify");
    if (status.ok) {
      const json = (await status.json()) as { configured?: boolean };
      setEmailConfigured(Boolean(json.configured));
    }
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

  function startEdit(offer: Offer) {
    setFormOpen(true);
    setEditingId(offer.id);
    setForm({
      category_filter: offer.category_filter ?? "",
      title: offer.title,
      place: offer.place ?? "",
      contract_start_date: offer.contract_start_date ?? "",
      contract_end_date: offer.contract_end_date ?? "",
      event_date: offer.event_date ?? "",
      deadline: offer.deadline ?? "",
      salary: offer.salary ?? "",
      description: offer.description ?? "",
    });
    setImageFile(null);
  }

  async function saveOffer(sendEmail: boolean) {
    if (!form.title.trim()) {
      setError("El nombre de la convocatoria es obligatorio.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      place: form.place || null,
      contract_start_date: form.contract_start_date || null,
      contract_end_date: form.contract_end_date || null,
      event_date: form.event_date || null,
      deadline: form.deadline || null,
      salary: form.salary || null,
      category_filter: form.category_filter || null,
    };

    if (isDemoMode()) {
      setMessage(editingId ? "Convocatoria actualizada." : "Convocatoria creada.");
      setForm(emptyForm);
      setEditingId(null);
      setFormOpen(false);
      setSaving(false);
      return;
    }

    let imageUrl: string | undefined;
    if (imageFile) {
      const prepared = await prepareUpload("offer-images", imageFile, (es) => es);
      if (prepared.error) {
        setError(prepared.error);
        setSaving(false);
        return;
      }
      const ext = prepared.file.name.split(".").pop();
      const path = `offers/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("offer-images").upload(path, prepared.file);
      if (uploadError) {
        setError("No se pudo subir la imagen: " + uploadError.message);
        setSaving(false);
        return;
      }
      imageUrl = supabase.storage.from("offer-images").getPublicUrl(path).data.publicUrl;
    }

    const { data: userData } = await supabase.auth.getUser();
    const write = editingId
      ? supabase.from("offers").update({ ...payload, ...(imageUrl ? { image_url: imageUrl } : {}) }).eq("id", editingId).select().single()
      : supabase.from("offers").insert({ ...payload, image_url: imageUrl ?? null, created_by: userData.user?.id ?? null }).select().single();
    const { data: saved, error: saveError } = await write;
    if (saveError || !saved) {
      setError(saveError?.message || "No se pudo guardar la convocatoria.");
      setSaving(false);
      return;
    }

    if (sendEmail && !editingId) {
      const { data: sessionData } = await supabase.auth.getSession();
      const notify = await fetch("/api/admin/offers/notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionData.session?.access_token ?? ""}`,
        },
        body: JSON.stringify({ offerId: saved.id }),
      });
      const notifyJson = (await notify.json()) as { skipped?: boolean; sent?: number; failed?: number; error?: string };
      if (notifyJson.skipped) {
        setMessage("Convocatoria publicada. Los correos no están configurados (faltan RESEND_API_KEY o RESEND_FROM).");
      } else if (!notify.ok) {
        setMessage("Convocatoria publicada, pero el envío de correos falló: " + (notifyJson.error || "error desconocido"));
      } else {
        const failed = notifyJson.failed ?? 0;
        setMessage(
          failed > 0
            ? `Convocatoria publicada. Correos enviados: ${notifyJson.sent ?? 0}. Fallidos: ${failed}.`
            : `Convocatoria publicada. Correos enviados: ${notifyJson.sent ?? 0}.`,
        );
      }
    } else {
      setMessage(editingId ? "Convocatoria actualizada." : "Convocatoria publicada.");
    }
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(false);
    setImageFile(null);
    setSaving(false);
    await load();
  }

  async function deleteOffer(offer: Offer) {
    if (!window.confirm(`¿Eliminar la convocatoria "${offer.title}"?`)) return;
    if (isDemoMode()) {
      setOffers(offers.filter((item) => item.id !== offer.id));
      return;
    }
    const { error: deleteError } = await supabase.from("offers").delete().eq("id", offer.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await load();
  }

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";

  return (
    <div className="space-y-8">
      {emailConfigured === false ? (
        <p className="border border-primary/40 bg-stage p-4 text-sm">
          Los correos no están configurados. Añade `RESEND_API_KEY` y `RESEND_FROM` en Vercel para enviar las ofertas por email.
        </p>
      ) : null}

      {canEdit && !formOpen ? (
        <Button variant="lux" onClick={() => { setEditingId(null); setForm(emptyForm); setFormOpen(true); }}>
          Nueva oferta o comunicado
        </Button>
      ) : null}

      {canEdit && formOpen ? (
      <section className="border border-border bg-stage p-6">
        <h2 className="font-display text-3xl">{editingId ? "Editar convocatoria" : "Nueva oferta o comunicado"}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="text-sm">
            Categoría
            <select className={`${fieldClass} mt-1`} value={form.category_filter} onChange={(e) => setForm({ ...form, category_filter: e.target.value })}>
              <option value="">Todas las categorías</option>
              {ARTIST_CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Nombre de la convocatoria
            <input className={`${fieldClass} mt-1`} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="text-sm">
            Lugar
            <input className={`${fieldClass} mt-1`} value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
          </label>
          <DatePicker label="Fecha inicio del contrato" value={form.contract_start_date} onChange={(value) => setForm({ ...form, contract_start_date: value })} className={fieldClass} />
          <DatePicker label="Fecha final del contrato" value={form.contract_end_date} onChange={(value) => setForm({ ...form, contract_end_date: value })} className={fieldClass} />
          <DatePicker label="Fecha de la convocatoria" value={form.event_date} onChange={(value) => setForm({ ...form, event_date: value })} className={fieldClass} />
          <DatePicker label="Abierta hasta" value={form.deadline} onChange={(value) => setForm({ ...form, deadline: value })} className={fieldClass} />
          <label className="text-sm">
            Salario
            <input className={`${fieldClass} mt-1`} value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="USD 2.000/mes" />
          </label>
          <label className="text-sm md:col-span-2">
            Descripción
            <textarea className={`${fieldClass} mt-1`} rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label className="text-sm md:col-span-2">
            Imagen opcional
            <input className="mt-1 block text-sm" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="lux" disabled={saving} onClick={() => void saveOffer(!editingId)}>
            {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Publicar y enviar"}
          </Button>
          <Button variant="luxOutline" onClick={() => { setEditingId(null); setForm(emptyForm); setFormOpen(false); }}>Cancelar</Button>
        </div>
        {message ? <p className="mt-3 text-sm text-success">{message}</p> : null}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </section>
      ) : error ? <p className="text-sm text-destructive">{error}</p> : null}

      <section className="space-y-6">
        {offers.map((offer) => {
          const interested = interests.filter((item) => item.offer_id === offer.id);
          return (
            <article key={offer.id} id={`offer-${offer.id}`} className="border border-border bg-stage p-6">
              <OfferDetails offer={offer} />
              {canEdit ? (
              <div className="mt-4 flex gap-3">
                <Button variant="luxOutline" onClick={() => startEdit(offer)}>Editar</Button>
                <Button variant="luxOutline" onClick={() => void deleteOffer(offer)}>Eliminar</Button>
              </div>
              ) : null}
              <div className="mt-5 border-t border-border pt-4">
                <p className="text-sm">Interesados: {interested.length}</p>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {interested.map((item) => {
                    const artist = artists.find((row) => row.id === item.artist_id);
                    return <li key={item.id}>{artist ? `${artistDisplayName(artist)} · ${artist.email ?? ""}` : item.artist_id}</li>;
                  })}
                </ul>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
