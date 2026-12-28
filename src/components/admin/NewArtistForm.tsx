"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import { ARTIST_CATEGORIES, ARTIST_STATUSES, ARTIST_STATUS_LABELS, type ArtistStatus } from "@/lib/types";

const empty = {
  full_name: "",
  artistic_name: "",
  email: "",
  phone_whatsapp: "",
  nationality: "",
  address_city: "",
  address_country: "",
  main_category: "",
  years_experience: "",
  bio: "",
  videos: "",
  status: "nuevo" as ArtistStatus,
};

export function NewArtistForm() {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [photos, setPhotos] = useState<File[]>([]);
  const [cv, setCv] = useState<File | null>(null);
  const [cedula, setCedula] = useState<File | null>(null);
  const [pasaporte, setPasaporte] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";

  function set<K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function upload(bucket: string, artistId: string, file: File) {
    const ext = file.name.split(".").pop();
    const path = `profiles/${artistId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file);
    if (uploadError) throw new Error(uploadError.message);
    return path;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    if (isDemoMode()) {
      router.push("/admin/artistas");
      return;
    }
    const { data: created, error: insertError } = await supabase
      .from("artist_profiles")
      .insert({
        user_id: null,
        full_name: form.full_name || null,
        artistic_name: form.artistic_name || null,
        email: form.email.trim() || null,
        phone_whatsapp: form.phone_whatsapp || null,
        nationality: form.nationality || null,
        address_city: form.address_city || null,
        address_country: form.address_country || null,
        main_category: form.main_category || null,
        years_experience: form.years_experience ? Number(form.years_experience) : null,
        bio: form.bio || null,
        videos: form.videos.split("\n").map((item) => item.trim()).filter(Boolean),
        status: form.status,
      })
      .select()
      .single();
    if (insertError || !created) {
      setError(insertError?.message || "No se pudo crear el artista.");
      setSaving(false);
      return;
    }
    try {
      const photoPaths: string[] = [];
      for (const file of photos.slice(0, 10)) {
        photoPaths.push(await upload("artist-photos", created.id, file));
      }
      let cvUrl: string | null = null;
      if (cv) cvUrl = await upload("artist-documents", created.id, cv);
      if (photoPaths.length || cvUrl) {
        const { error: updateError } = await supabase
          .from("artist_profiles")
          .update({ photos: photoPaths, cv_url: cvUrl })
          .eq("id", created.id);
        if (updateError) throw new Error(updateError.message);
      }
      for (const [type, file] of [
        ["cedula", cedula],
        ["pasaporte", pasaporte],
      ] as const) {
        if (!file) continue;
        const path = await upload("artist-documents", created.id, file);
        const { error: docError } = await supabase.from("artist_documents").insert({
          artist_id: created.id,
          document_type: type,
          file_name: file.name,
          file_url: path,
        });
        if (docError) throw new Error(docError.message);
      }
      router.push(`/admin/artistas/${created.id}`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "El perfil se creó, pero falló una carga.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
      <div>
        <p className="eyebrow">Artistas</p>
        <h2 className="mt-2 font-display text-4xl">Agregar artista</h2>
      </div>
      <section className="grid gap-4 border border-border bg-stage p-6 md:grid-cols-2">
        <Field label="Nombre completo" value={form.full_name} onChange={(value) => set("full_name", value)} className={fieldClass} />
        <Field label="Nombre artístico" value={form.artistic_name} onChange={(value) => set("artistic_name", value)} className={fieldClass} />
        <Field label="Correo (opcional)" value={form.email} onChange={(value) => set("email", value)} className={fieldClass} type="email" />
        <Field label="Teléfono / WhatsApp" value={form.phone_whatsapp} onChange={(value) => set("phone_whatsapp", value)} className={fieldClass} />
        <Field label="Nacionalidad" value={form.nationality} onChange={(value) => set("nationality", value)} className={fieldClass} />
        <Field label="Ciudad" value={form.address_city} onChange={(value) => set("address_city", value)} className={fieldClass} />
        <Field label="País" value={form.address_country} onChange={(value) => set("address_country", value)} className={fieldClass} />
        <Field label="Años de experiencia" value={form.years_experience} onChange={(value) => set("years_experience", value)} className={fieldClass} type="number" />
        <label className="text-sm">
          Categoría
          <select className={`${fieldClass} mt-1`} value={form.main_category} onChange={(e) => set("main_category", e.target.value)}>
            <option value="">Selecciona...</option>
            {ARTIST_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Estado
          <select className={`${fieldClass} mt-1`} value={form.status} onChange={(e) => set("status", e.target.value as ArtistStatus)}>
            {ARTIST_STATUSES.map((status) => (
              <option key={status} value={status}>{ARTIST_STATUS_LABELS[status]}</option>
            ))}
          </select>
        </label>
        <label className="text-sm md:col-span-2">
          Biografía
          <textarea className={`${fieldClass} mt-1`} rows={4} value={form.bio} onChange={(e) => set("bio", e.target.value)} />
        </label>
        <label className="text-sm md:col-span-2">
          Videos (un enlace por línea)
          <textarea className={`${fieldClass} mt-1`} rows={3} value={form.videos} onChange={(e) => set("videos", e.target.value)} />
        </label>
        <label className="text-sm">
          Fotos
          <input className="mt-1 block text-sm" type="file" accept="image/*" multiple onChange={(e) => setPhotos(Array.from(e.target.files ?? []))} />
        </label>
        <label className="text-sm">
          CV (PDF)
          <input className="mt-1 block text-sm" type="file" accept=".pdf" onChange={(e) => setCv(e.target.files?.[0] ?? null)} />
        </label>
        <label className="text-sm">
          Cédula
          <input className="mt-1 block text-sm" type="file" accept=".pdf,image/*" onChange={(e) => setCedula(e.target.files?.[0] ?? null)} />
        </label>
        <label className="text-sm">
          Pasaporte
          <input className="mt-1 block text-sm" type="file" accept=".pdf,image/*" onChange={(e) => setPasaporte(e.target.files?.[0] ?? null)} />
        </label>
      </section>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" variant="lux" disabled={saving}>{saving ? "Guardando..." : "Crear artista"}</Button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  className,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  type?: string;
}) {
  return (
    <label className="text-sm">
      {label}
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className={`${className} mt-1`} />
    </label>
  );
}
