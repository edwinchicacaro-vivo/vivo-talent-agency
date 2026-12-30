"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DatePicker } from "@/components/artist/DatePicker";
import { PhoneField } from "@/components/artist/PhoneField";
import { SpecialtyFields } from "@/components/artist/SpecialtyFields";
import { UnsavedGuard } from "@/components/artist/UnsavedGuard";
import { CustomFieldInputs } from "@/components/artist/CustomFieldInputs";
import { HiddenFieldsPanel } from "@/components/artist/HiddenFieldsPanel";
import {
  DEFAULT_FORM_CONFIG,
  asCustomAnswers,
  fieldLabel,
  isFieldVisible,
  type ArtistFormConfig,
  type CustomFieldValue,
} from "@/lib/artist-form-config";
import { loadArtistFormConfig, writeDemoCustomFields } from "@/lib/artist-form-store";
import { useAdminAccess } from "@/lib/admin-access";
import { normalizeProfile, profilePayload } from "@/lib/artist-ficha";
import { DEMO_ARTISTS, isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import {
  ARTIST_CATEGORIES,
  ETHNICITY_OPTIONS,
  GENDER_OPTIONS,
  legalName,
  type ArtistProfile,
} from "@/lib/types";

export function AdminArtistEditor() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { canEdit } = useAdminAccess();
  const [profile, setProfile] = useState<ArtistProfile | null>(null);
  const [saved, setSaved] = useState<ArtistProfile | null>(null);
  const [error, setError] = useState("");
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [formConfig, setFormConfig] = useState<ArtistFormConfig>(DEFAULT_FORM_CONFIG);
  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";
  const dirty = Boolean(profile && saved && JSON.stringify(profilePayload(profile)) !== JSON.stringify(profilePayload(saved)));

  useEffect(() => {
    async function load() {
      if (isDemoMode()) {
        const found = DEMO_ARTISTS.find((item) => item.id === params.id);
        if (found) {
          const next = normalizeProfile(found);
          setProfile(next);
          setSaved(next);
        }
        setFormConfig(await loadArtistFormConfig());
        return;
      }
      const { data, error: loadError } = await supabase.from("artist_profiles").select("*").eq("id", params.id).single();
      if (loadError || !data) {
        setError(loadError?.message || "No se encontró el artista.");
        return;
      }
      const next = normalizeProfile(data as ArtistProfile);
      setProfile(next);
      setSaved(next);
      setFormConfig(await loadArtistFormConfig());
    }
    void load();
  }, [params.id]);

  function update<K extends keyof ArtistProfile>(field: K, value: ArtistProfile[K]) {
    setProfile((current) => (current ? { ...current, [field]: value } : current));
  }

  async function save() {
    if (!profile) return;
    if (isDemoMode()) {
      writeDemoCustomFields(profile.id, profile.custom_fields ?? {});
    }
    if (!isDemoMode()) {
      const { error: saveError } = await supabase.from("artist_profiles").update(profilePayload(profile)).eq("id", profile.id);
      if (saveError) {
        setError(saveError.message);
        return;
      }
    }
    setSaved(profile);
    router.push(`/admin/artistas/${profile.id}`);
  }

  if (!canEdit) return <p className="text-sm text-muted-foreground">No tienes permiso para editar esta ficha.</p>;
  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!profile) return <p className="text-sm text-muted-foreground">Cargando ficha...</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Artistas</p>
        <h2 className="mt-2 font-display text-4xl">Editar perfil</h2>
        <p className="mt-2 text-sm text-muted-foreground">{legalName(profile)}</p>
      </div>
      <section className="grid gap-4 border border-border bg-stage p-6 md:grid-cols-2">
        <label className="text-sm">{fieldLabel(formConfig.fields.find((item) => item.id === "first_name")!, (es) => es)}<input className={`${fieldClass} mt-1`} value={profile.first_name || ""} onChange={(e) => update("first_name", e.target.value)} /></label>
        <label className="text-sm">{fieldLabel(formConfig.fields.find((item) => item.id === "last_name")!, (es) => es)}<input className={`${fieldClass} mt-1`} value={profile.last_name || ""} onChange={(e) => update("last_name", e.target.value)} /></label>
        {isFieldVisible(formConfig, "artistic_name") ? <label className="text-sm">{fieldLabel(formConfig.fields.find((item) => item.id === "artistic_name")!, (es) => es)}<input className={`${fieldClass} mt-1`} value={profile.artistic_name || ""} onChange={(e) => update("artistic_name", e.target.value)} /></label> : null}
        {isFieldVisible(formConfig, "birth_date") ? <DatePicker label={fieldLabel(formConfig.fields.find((item) => item.id === "birth_date")!, (es) => es)} value={profile.birth_date?.slice(0, 10) || ""} onChange={(value) => update("birth_date", value)} className={fieldClass} /> : null}
        <label className="text-sm">
          Género
          <select className={`${fieldClass} mt-1`} value={profile.gender || ""} onChange={(e) => update("gender", e.target.value)}>
            <option value="">Selecciona...</option>
            {GENDER_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.es}</option>)}
          </select>
        </label>
        <PhoneField label="Teléfono" value={profile.phone || ""} onChange={(value) => update("phone", value)} className={fieldClass} searchLabel="Buscar país" />
        <PhoneField label="WhatsApp" value={profile.whatsapp || ""} onChange={(value) => update("whatsapp", value)} className={fieldClass} searchLabel="Buscar país" />
        <DatePicker label="Fecha de disponibilidad" value={profile.availability_date?.slice(0, 10) || ""} onChange={(value) => update("availability_date", value)} className={fieldClass} />
        <label className="text-sm md:col-span-2">
          Observaciones sobre la disponibilidad
          <textarea className={`${fieldClass} mt-1`} rows={3} value={profile.availability_notes || ""} onChange={(e) => update("availability_notes", e.target.value)} />
        </label>
        <label className="text-sm">
          Etnia / tono de piel
          <select className={`${fieldClass} mt-1`} value={profile.ethnicity || ""} onChange={(e) => update("ethnicity", e.target.value)}>
            <option value="">Opcional</option>
            {ETHNICITY_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.es}</option>)}
          </select>
        </label>
        <label className="text-sm">
          Categoría principal
          <select className={`${fieldClass} mt-1`} value={profile.main_category || ""} onChange={(e) => update("main_category", e.target.value)}>
            <option value="">Selecciona...</option>
            {ARTIST_CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <div className="md:col-span-2">
          <SpecialtyFields profile={profile} onChange={update} className={fieldClass} tr={(es) => es} />
        </div>
        <div className="md:col-span-2">
          <CustomFieldInputs
            fields={formConfig.fields.filter((field) => field.kind === "custom" && field.visible && !field.deleted)}
            answers={asCustomAnswers(profile.custom_fields)}
            onChange={(id: string, value: CustomFieldValue) =>
              setProfile((current) => (current ? { ...current, custom_fields: { ...(current.custom_fields ?? {}), [id]: value } } : current))
            }
            className={fieldClass}
            tr={(es) => es}
          />
        </div>
      </section>
      <HiddenFieldsPanel profile={profile} config={formConfig} />
      <div className="flex gap-3">
        <button type="button" className="bg-primary px-4 py-2 text-xs uppercase tracking-[0.14em] text-primary-foreground" onClick={() => void save()}>Guardar</button>
        <button
          type="button"
          className="border border-border px-4 py-2 text-xs uppercase tracking-[0.14em]"
          onClick={() => {
            if (dirty) setLeaveOpen(true);
            else router.push(`/admin/artistas/${profile.id}`);
          }}
        >
          Cancelar
        </button>
      </div>
      <UnsavedGuard dirty={dirty && !leaveOpen} onLeave={() => setProfile(saved)} />
      {leaveOpen ? (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-foreground/40 p-4">
          <div className="w-full max-w-md border border-border bg-stage p-6">
            <p className="text-sm">Tienes cambios sin guardar. ¿Seguro que quieres salir sin guardar?</p>
            <div className="mt-5 flex gap-3">
              <button type="button" className="border border-border px-4 py-2 text-xs uppercase tracking-[0.14em]" onClick={() => setLeaveOpen(false)}>Seguir editando</button>
              <button type="button" className="bg-primary px-4 py-2 text-xs uppercase tracking-[0.14em] text-primary-foreground" onClick={() => router.push(`/admin/artistas/${profile.id}`)}>Salir sin guardar</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
