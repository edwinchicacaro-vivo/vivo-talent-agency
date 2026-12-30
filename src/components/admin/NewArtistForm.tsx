"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/artist/DatePicker";
import { PhoneField } from "@/components/artist/PhoneField";
import { isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import { prepareUpload } from "@/lib/uploads";
import {
  ARTIST_CATEGORIES,
  ARTIST_STATUSES,
  ARTIST_STATUS_LABELS,
  DOCUMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  SHIRT_SIZES,
  type ArtistStatus,
} from "@/lib/types";

const empty = {
  first_name: "",
  last_name: "",
  artistic_name: "",
  email: "",
  phone: "",
  whatsapp: "",
  nationality: "",
  birth_date: "",
  gender: "",
  document_type: "",
  document_number: "",
  address_city: "",
  address_country: "",
  height_cm: "",
  weight_kg: "",
  shirt_size: "",
  pants_size: "",
  shoe_size: "",
  hair_color: "",
  eye_color: "",
  availability_date: "",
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

  async function upload(bucket: "artist-photos" | "artist-documents", artistId: string, file: File) {
    const prepared = await prepareUpload(bucket, file, (es) => es);
    if (prepared.error) throw new Error(prepared.error);
    const ext = prepared.file.name.split(".").pop();
    const path = `profiles/${artistId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, prepared.file);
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
        first_name: form.first_name || null,
        last_name: form.last_name || null,
        full_name: [form.first_name, form.last_name].filter(Boolean).join(" ") || null,
        artistic_name: form.artistic_name || null,
        email: form.email.trim() || null,
        phone: form.phone || null,
        whatsapp: form.whatsapp || null,
        phone_whatsapp: form.whatsapp || form.phone || null,
        nationality: form.nationality || null,
        birth_date: form.birth_date || null,
        gender: form.gender || null,
        document_type: form.document_type || null,
        document_number: form.document_number || null,
        address_city: form.address_city || null,
        address_country: form.address_country || null,
        height_cm: form.height_cm ? Number(form.height_cm) : null,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
        shirt_size: form.shirt_size || null,
        pants_size: form.pants_size || null,
        shoe_size: form.shoe_size || null,
        hair_color: form.hair_color || null,
        eye_color: form.eye_color || null,
        availability_date: form.availability_date || null,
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
        <Field label="Nombres" value={form.first_name} onChange={(value) => set("first_name", value)} className={fieldClass} />
        <Field label="Apellidos" value={form.last_name} onChange={(value) => set("last_name", value)} className={fieldClass} />
        <Field label="Nombre artístico" value={form.artistic_name} onChange={(value) => set("artistic_name", value)} className={fieldClass} />
        <Field label="Correo (opcional)" value={form.email} onChange={(value) => set("email", value)} className={fieldClass} type="email" />
        <PhoneField label="Teléfono" value={form.phone} onChange={(value) => set("phone", value)} className={fieldClass} searchLabel="Buscar país" />
        <PhoneField label="WhatsApp" value={form.whatsapp} onChange={(value) => set("whatsapp", value)} className={fieldClass} searchLabel="Buscar país" />
        <Field label="Nacionalidad" value={form.nationality} onChange={(value) => set("nationality", value)} className={fieldClass} />
        <DatePicker label="Fecha de nacimiento" value={form.birth_date} onChange={(value) => set("birth_date", value)} className={fieldClass} />
        <label className="text-sm">
          Género
          <select className={`${fieldClass} mt-1`} value={form.gender} onChange={(e) => set("gender", e.target.value)}>
            <option value="">Selecciona...</option>
            {GENDER_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>{item.es}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Tipo de documento
          <select className={`${fieldClass} mt-1`} value={form.document_type} onChange={(e) => set("document_type", e.target.value)}>
            <option value="">Selecciona...</option>
            {DOCUMENT_TYPE_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>{item.es}</option>
            ))}
          </select>
        </label>
        <Field label="Número de documento" value={form.document_number} onChange={(value) => set("document_number", value)} className={fieldClass} />
        <Field label="Ciudad de residencia" value={form.address_city} onChange={(value) => set("address_city", value)} className={fieldClass} />
        <Field label="País de residencia" value={form.address_country} onChange={(value) => set("address_country", value)} className={fieldClass} />
        <Field label="Estatura (cm)" value={form.height_cm} onChange={(value) => set("height_cm", value)} className={fieldClass} type="number" />
        <Field label="Peso (kg)" value={form.weight_kg} onChange={(value) => set("weight_kg", value)} className={fieldClass} type="number" />
        <label className="text-sm">
          Talla de camisa / top
          <select className={`${fieldClass} mt-1`} value={form.shirt_size} onChange={(e) => set("shirt_size", e.target.value)}>
            <option value="">Selecciona...</option>
            {SHIRT_SIZES.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>
        <Field label="Talla de pantalón" value={form.pants_size} onChange={(value) => set("pants_size", value)} className={fieldClass} />
        <Field label="Talla de calzado (EU/US)" value={form.shoe_size} onChange={(value) => set("shoe_size", value)} className={fieldClass} />
        <Field label="Color de cabello" value={form.hair_color} onChange={(value) => set("hair_color", value)} className={fieldClass} />
        <Field label="Color de ojos" value={form.eye_color} onChange={(value) => set("eye_color", value)} className={fieldClass} />
        <DatePicker label="Fecha de disponibilidad" value={form.availability_date} onChange={(value) => set("availability_date", value)} className={fieldClass} />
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
