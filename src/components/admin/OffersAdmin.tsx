"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DEMO_ARTISTS, DEMO_INTERESTS, DEMO_OFFERS, isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import {
  ARTIST_CATEGORIES,
  artistDisplayName,
  categoryLabel,
  type ArtistProfile,
  type Offer,
  type OfferInterest,
} from "@/lib/types";

const emptyForm = {
  title: "",
  description: "",
  event_date: "",
  place: "",
  deadline: "",
  category_filter: "",
};

export function OffersAdmin() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [interests, setInterests] = useState<OfferInterest[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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

  async function createOffer() {
    if (!form.title.trim() || !form.description.trim()) {
      setError("El título y la descripción son obligatorios.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    if (isDemoMode()) {
      const offer: Offer = {
        id: `demo-offer-${Date.now()}`,
        title: form.title.trim(),
        description: form.description.trim(),
        event_date: form.event_date || null,
        place: form.place || null,
        deadline: form.deadline || null,
        image_url: imageFile ? URL.createObjectURL(imageFile) : null,
        category_filter: form.category_filter || null,
        created_by: "demo-admin",
        created_at: new Date().toISOString(),
      };
      setOffers([offer, ...offers]);
      setForm(emptyForm);
      setImageFile(null);
      setMessage("Oferta creada. Los correos no están configurados en este entorno de demostración.");
      setSaving(false);
      return;
    }

    let imageUrl: string | null = null;
    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const path = `offers/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("offer-images").upload(path, imageFile);
      if (uploadError) {
        setError("No se pudo subir la imagen: " + uploadError.message);
        setSaving(false);
        return;
      }
      imageUrl = supabase.storage.from("offer-images").getPublicUrl(path).data.publicUrl;
    }

    const { data: userData } = await supabase.auth.getUser();
    const { data: created, error: insertError } = await supabase
      .from("offers")
      .insert({
        title: form.title.trim(),
        description: form.description.trim(),
        event_date: form.event_date || null,
        place: form.place || null,
        deadline: form.deadline || null,
        image_url: imageUrl,
        category_filter: form.category_filter || null,
        created_by: userData.user?.id ?? null,
      })
      .select()
      .single();

    if (insertError || !created) {
      setError(insertError?.message || "No se pudo crear la oferta.");
      setSaving(false);
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const notify = await fetch("/api/admin/offers/notify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionData.session?.access_token ?? ""}`,
      },
      body: JSON.stringify({ offerId: created.id }),
    });
    const notifyJson = (await notify.json()) as { skipped?: boolean; sent?: number; error?: string };
    if (notifyJson.skipped) {
      setMessage("Oferta publicada. Los correos no están configurados (faltan RESEND_API_KEY o RESEND_FROM).");
    } else if (!notify.ok) {
      setMessage("Oferta publicada, pero el envío de correos falló: " + (notifyJson.error || "error desconocido"));
    } else {
      setMessage(`Oferta publicada. Correos enviados: ${notifyJson.sent ?? 0}.`);
    }
    setForm(emptyForm);
    setImageFile(null);
    setSaving(false);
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

      <section className="border border-border bg-stage p-6">
        <h2 className="font-display text-3xl">Nueva oferta o comunicado</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <input className={fieldClass} placeholder="Título" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className={fieldClass} placeholder="Lugar" value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
          <input className={fieldClass} type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
          <input className={fieldClass} type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <select className={fieldClass} value={form.category_filter} onChange={(e) => setForm({ ...form, category_filter: e.target.value })}>
            <option value="">Todas las categorías</option>
            {ARTIST_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <label className="text-sm text-muted-foreground">
            Imagen opcional
            <input className="mt-1 block text-sm" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
          </label>
          <textarea
            className={`${fieldClass} md:col-span-2`}
            rows={4}
            placeholder="Descripción"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <Button className="mt-4" variant="lux" disabled={saving} onClick={() => void createOffer()}>
          {saving ? "Publicando..." : "Publicar y enviar"}
        </Button>
        {message ? <p className="mt-3 text-sm text-success">{message}</p> : null}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </section>

      <section className="space-y-6">
        {offers.map((offer) => {
          const interested = interests.filter((item) => item.offer_id === offer.id);
          return (
            <article key={offer.id} className="border border-border bg-stage p-6">
              <div className="flex flex-col gap-4 md:flex-row">
                {offer.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={offer.image_url} alt="" className="h-36 w-full object-cover md:w-56" />
                ) : null}
                <div className="flex-1">
                  <p className="eyebrow">{offer.category_filter ? categoryLabel(offer.category_filter) : "Todas las categorías"}</p>
                  <h3 className="mt-2 font-display text-3xl">{offer.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{offer.description}</p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {[offer.event_date, offer.place, offer.deadline ? `Límite ${offer.deadline}` : null].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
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
