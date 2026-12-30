"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UnsavedGuard } from "@/components/artist/UnsavedGuard";
import { useAdminAccess } from "@/lib/admin-access";
import { isDemoMode } from "@/lib/demo";
import { compressSiteImage, isAllowedSiteImage } from "@/lib/site-image";
import { SITE_IMAGE_MAX_BYTES, formatMb } from "@/lib/uploads";
import { DEMO_SITE_CONTENT_KEY, useSiteContent, type SiteContentRow } from "@/lib/site-content";
import {
  FOCUS_POSITION,
  SITE_FIELDS,
  SITE_GALLERIES,
  SITE_PAGES,
  parseGallery,
  type GalleryFocus,
  type GalleryPhoto,
  type SiteField,
  type SiteGallery,
} from "@/lib/site-content-catalog";
import { supabase } from "@/lib/supabase/client";

type Draft = Record<string, SiteContentRow>;

function cloneRows(rows: Record<string, SiteContentRow>): Draft {
  return Object.fromEntries(Object.entries(rows).map(([key, row]) => [key, { ...row }]));
}

function sameRow(a: SiteContentRow | undefined, b: SiteContentRow | undefined) {
  return (a?.value_es ?? "") === (b?.value_es ?? "") && (a?.value_en ?? "") === (b?.value_en ?? "") && (a?.image_url ?? "") === (b?.image_url ?? "");
}

export function SiteContentAdmin() {
  const { isSuperadmin } = useAdminAccess();
  const { rows, reload } = useSiteContent();
  const [page, setPage] = useState<(typeof SITE_PAGES)[number]["id"]>("inicio");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<Record<string, Blob>>({});
  const saved = useMemo(() => cloneRows(rows), [rows]);
  const current = draft ?? saved;

  const dirty = useMemo(() => {
    if (Object.keys(pendingFiles).length > 0) return true;
    if (!draft) return false;
    return (
      SITE_FIELDS.some((field) => !sameRow(draft[field.key], saved[field.key])) ||
      SITE_GALLERIES.some((gallery) => (draft[gallery.key]?.value_es ?? "") !== (saved[gallery.key]?.value_es ?? ""))
    );
  }, [draft, pendingFiles, saved]);

  const sections = useMemo(() => {
    const fields = SITE_FIELDS.filter((field) => field.page === page && !field.key.startsWith("hero.cover."));
    const groups: { id: string; label: string; fields: SiteField[] }[] = [];
    for (const field of fields) {
      const current = groups.find((group) => group.id === field.section);
      if (current) current.fields.push(field);
      else groups.push({ id: field.section, label: field.sectionLabel, fields: [field] });
    }
    return groups;
  }, [page]);

  const pageMeta = SITE_PAGES.find((item) => item.id === page) ?? SITE_PAGES[0];

  if (!isSuperadmin) {
    return <p className="text-sm text-muted-foreground">Solo el superadministrador puede editar el sitio web.</p>;
  }

  function updateText(key: string, lang: "es" | "en", value: string) {
    setDraft((previous) => {
      const base = previous ?? cloneRows(rows);
      return {
        ...base,
        [key]: { ...base[key], key, value_es: lang === "es" ? value : base[key]?.value_es ?? "", value_en: lang === "en" ? value : base[key]?.value_en ?? "", image_url: base[key]?.image_url ?? null },
      };
    });
  }

  function restoreField(field: SiteField) {
    setDraft((previous) => {
      const base = previous ?? cloneRows(rows);
      return {
        ...base,
        [field.key]: {
          key: field.key,
          value_es: field.es,
          value_en: field.en,
          image_url: field.kind === "image" ? field.image ?? null : base[field.key]?.image_url ?? null,
        },
      };
    });
    if (field.kind === "image") {
      setPendingFiles((current) => {
        const next = { ...current };
        delete next[field.key];
        return next;
      });
    }
  }

  async function onPickImage(field: SiteField, file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      if (!isAllowedSiteImage(file)) throw new Error("Usa una imagen JPG, PNG o WEBP.");
      if (file.size > SITE_IMAGE_MAX_BYTES * 4) throw new Error(`La imagen supera el máximo de ${formatMb(SITE_IMAGE_MAX_BYTES)} después de comprimir, o es demasiado grande para procesarla.`);
      const blob = await compressSiteImage(file, field.maxEdge ?? 1920);
      if (blob.size > SITE_IMAGE_MAX_BYTES) throw new Error(`La imagen supera el máximo de ${formatMb(SITE_IMAGE_MAX_BYTES)}.`);
      const preview = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
        reader.readAsDataURL(blob);
      });
      setPendingFiles((current) => ({ ...current, [field.key]: blob }));
      setDraft((previous) => {
        const base = previous ?? cloneRows(rows);
        return {
          ...base,
          [field.key]: { ...base[field.key], key: field.key, image_url: preview },
        };
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo preparar la imagen.");
    }
  }

  function galleryPhotos(key: string) {
    const gallery = SITE_GALLERIES.find((item) => item.key === key);
    return parseGallery(current[key]?.value_es, gallery?.photos ?? []);
  }

  function setGallery(key: string, photos: GalleryPhoto[]) {
    setDraft((previous) => {
      const base = previous ?? cloneRows(rows);
      return {
        ...base,
        [key]: { key, value_es: JSON.stringify(photos), value_en: null, image_url: null },
      };
    });
  }

  function movePhoto(key: string, index: number, direction: number) {
    const photos = [...galleryPhotos(key)];
    const next = index + direction;
    if (next < 0 || next >= photos.length) return;
    const [photo] = photos.splice(index, 1);
    photos.splice(next, 0, photo);
    setGallery(key, photos);
  }

  async function onPickGalleryImage(gallery: SiteGallery, photoId: string | null, file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      if (!isAllowedSiteImage(file)) throw new Error("Usa una imagen JPG, PNG o WEBP.");
      if (file.size > SITE_IMAGE_MAX_BYTES * 4) throw new Error(`La imagen supera el máximo de ${formatMb(SITE_IMAGE_MAX_BYTES)} después de comprimir, o es demasiado grande para procesarla.`);
      const blob = await compressSiteImage(file, gallery.maxEdge);
      if (blob.size > SITE_IMAGE_MAX_BYTES) throw new Error(`La imagen supera el máximo de ${formatMb(SITE_IMAGE_MAX_BYTES)}.`);
      const preview = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
        reader.readAsDataURL(blob);
      });
      const photos = [...galleryPhotos(gallery.key)];
      const id = photoId ?? `${gallery.key}-${Date.now()}`;
      if (photoId) {
        const index = photos.findIndex((photo) => photo.id === photoId);
        if (index >= 0) photos[index] = { ...photos[index], src: preview };
      } else {
        photos.push({
          id,
          src: preview,
          es: "",
          en: "",
          position: "50% 50%",
          width: 1600,
          height: 1200,
          focus: "centro",
        });
      }
      setPendingFiles((current) => ({ ...current, [`${gallery.key}::${id}`]: blob }));
      setGallery(gallery.key, photos);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo preparar la imagen.");
    }
  }

  async function save() {
    setSaving(true);
    setError("");
    setStatus("");
    try {
      const next = cloneRows(current);
      if (isDemoMode()) {
        window.localStorage.setItem(DEMO_SITE_CONTENT_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event("vivo-site-content"));
      } else {
        for (const [key, blob] of Object.entries(pendingFiles)) {
          const path = `${key.replaceAll(".", "/").replaceAll("::", "/")}-${Date.now()}.webp`;
          const { error: uploadError } = await supabase.storage.from("site-images").upload(path, blob, {
            contentType: "image/webp",
            upsert: false,
          });
          if (uploadError) throw new Error("No se pudo subir la imagen: " + uploadError.message);
          const publicUrl = supabase.storage.from("site-images").getPublicUrl(path).data.publicUrl;
          if (key.includes("::")) {
            const [galleryKey, photoId] = key.split("::");
            const photos = parseGallery(next[galleryKey]?.value_es, SITE_GALLERIES.find((item) => item.key === galleryKey)?.photos ?? []).map((photo) =>
              photo.id === photoId ? { ...photo, src: publicUrl } : photo,
            );
            next[galleryKey] = { key: galleryKey, value_es: JSON.stringify(photos), value_en: null, image_url: null };
          } else {
            next[key] = {
              ...next[key],
              key,
              image_url: publicUrl,
            };
          }
        }
        const payload = SITE_FIELDS.map((field) => ({
          key: field.key,
          page: field.page,
          section: field.section,
          kind: field.kind,
          value_es: next[field.key]?.value_es ?? field.es,
          value_en: next[field.key]?.value_en ?? field.en,
          image_url: field.kind === "image" ? next[field.key]?.image_url ?? field.image ?? null : null,
          updated_at: new Date().toISOString(),
        }));
        const galleryPayload = SITE_GALLERIES.map((gallery) => ({
          key: gallery.key,
          page: gallery.page,
          section: gallery.section,
          kind: "gallery",
          value_es: next[gallery.key]?.value_es ?? JSON.stringify(gallery.photos),
          value_en: null,
          image_url: null,
          updated_at: new Date().toISOString(),
        }));
        const { error: saveError } = await supabase.from("site_content").upsert([...payload, ...galleryPayload], { onConflict: "key" });
        if (saveError) throw new Error(saveError.message);
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (token) {
          await fetch("/api/admin/site-content/revalidate", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      }
      setPendingFiles({});
      setDraft(null);
      await reload();
      setStatus("Cambios guardados. Ya puedes verlos en la página pública.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudieron guardar los cambios.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pb-24">
      <UnsavedGuard dirty={dirty} onLeave={() => setDraft(null)} />
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Sitio web</p>
          <h2 className="mt-3 font-display text-4xl">Contenido público</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Edita títulos, textos, botones e imágenes. El español y el inglés se ven juntos. Los demás idiomas siguen el texto en español cuando hay traducción.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="luxOutline">
            <Link href={pageMeta.href} target="_blank">Ver página</Link>
          </Button>
          <Button variant="brand" onClick={() => void save()} disabled={!dirty || saving}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {SITE_PAGES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPage(item.id)}
            className={`border px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] ${
              page === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error ? <p className="mb-4 text-sm text-primary">{error}</p> : null}
      {status ? <p className="mb-4 text-sm text-muted-foreground">{status}</p> : null}
      {dirty ? <p className="mb-4 text-sm text-muted-foreground">Hay cambios sin guardar.</p> : null}

      <div className="space-y-6">
        {sections.map((section) => (
          <section key={section.id} className="border border-border bg-stage p-5 sm:p-6">
            <h3 className="font-display text-3xl">{section.label}</h3>
            <div className="mt-5 space-y-6">
              {section.fields.map((field) => {
                const row = current[field.key];
                return (
                  <div key={field.key} className="border-t border-border pt-5 first:border-t-0 first:pt-0">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-medium">{field.label}</p>
                      <button
                        type="button"
                        className="text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground underline decoration-primary underline-offset-4"
                        onClick={() => restoreField(field)}
                      >
                        {field.kind === "image" ? "Restaurar imagen original" : "Restaurar texto original"}
                      </button>
                    </div>
                    {field.kind === "image" ? (
                      <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={row?.image_url || field.image} alt={row?.value_es || field.es} className="h-40 w-full object-cover bg-background" />
                        <div className="space-y-3">
                          <p className="text-xs text-muted-foreground">Tamaño recomendado: {field.recommended}. Se aceptan JPG, PNG y WEBP.</p>
                          <label className="inline-flex cursor-pointer border border-border px-3 py-2 text-xs uppercase tracking-[0.14em]">
                            Elegir imagen
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              onChange={(event) => void onPickImage(field, event.target.files?.[0])}
                            />
                          </label>
                          <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            Texto alternativo ES
                            <input
                              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={row?.value_es ?? ""}
                              onChange={(event) => updateText(field.key, "es", event.target.value)}
                            />
                          </label>
                          <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            Texto alternativo EN
                            <input
                              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={row?.value_en ?? ""}
                              onChange={(event) => updateText(field.key, "en", event.target.value)}
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div className="grid gap-3 lg:grid-cols-2">
                        <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                          Español
                          {field.kind === "textarea" ? (
                            <textarea
                              className="mt-1 min-h-28 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={row?.value_es ?? ""}
                              onChange={(event) => updateText(field.key, "es", event.target.value)}
                            />
                          ) : (
                            <input
                              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={row?.value_es ?? ""}
                              onChange={(event) => updateText(field.key, "es", event.target.value)}
                            />
                          )}
                        </label>
                        <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                          English
                          {field.kind === "textarea" ? (
                            <textarea
                              className="mt-1 min-h-28 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={row?.value_en ?? ""}
                              onChange={(event) => updateText(field.key, "en", event.target.value)}
                            />
                          ) : (
                            <input
                              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={row?.value_en ?? ""}
                              onChange={(event) => updateText(field.key, "en", event.target.value)}
                            />
                          )}
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {SITE_GALLERIES.filter((gallery) => gallery.page === page && gallery.section === section.id).map((gallery) => {
              const photos = galleryPhotos(gallery.key);
              return (
                <div key={gallery.key} className="mt-8 border-t border-border pt-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{gallery.label}</p>
                      <p className="mt-1 text-xs text-muted-foreground">Tamaño recomendado: {gallery.recommended}. Puedes agregar, quitar, reordenar y cambiar el encuadre.</p>
                    </div>
                    <button
                      type="button"
                      className="text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground underline decoration-primary underline-offset-4"
                      onClick={() => {
                        setGallery(gallery.key, gallery.photos);
                        setPendingFiles((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith(`${gallery.key}::`))));
                      }}
                    >
                      Restaurar galería original
                    </button>
                  </div>
                  <div className="space-y-5">
                    {photos.map((photo, index) => (
                      <div key={photo.id} className="grid gap-4 border border-border bg-background p-4 lg:grid-cols-[180px_minmax(0,1fr)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.src} alt={photo.es} className="h-36 w-full object-cover" style={{ objectPosition: photo.position }} />
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-2">
                            <button type="button" className="border border-border px-3 py-1 text-xs uppercase tracking-[0.12em]" onClick={() => movePhoto(gallery.key, index, -1)} disabled={index === 0}>Subir</button>
                            <button type="button" className="border border-border px-3 py-1 text-xs uppercase tracking-[0.12em]" onClick={() => movePhoto(gallery.key, index, 1)} disabled={index === photos.length - 1}>Bajar</button>
                            <button
                              type="button"
                              className="border border-border px-3 py-1 text-xs uppercase tracking-[0.12em]"
                              onClick={() => {
                                setGallery(gallery.key, photos.filter((item) => item.id !== photo.id));
                                setPendingFiles((current) => {
                                  const next = { ...current };
                                  delete next[`${gallery.key}::${photo.id}`];
                                  return next;
                                });
                              }}
                              disabled={photos.length <= 1}
                            >
                              Quitar
                            </button>
                            <label className="inline-flex cursor-pointer border border-border px-3 py-1 text-xs uppercase tracking-[0.12em]">
                              Reemplazar
                              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => void onPickGalleryImage(gallery, photo.id, event.target.files?.[0])} />
                            </label>
                          </div>
                          <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            Encuadre
                            <select
                              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={photo.focus}
                              onChange={(event) => {
                                const focus = event.target.value as GalleryFocus;
                                setGallery(
                                  gallery.key,
                                  photos.map((item) =>
                                    item.id === photo.id
                                      ? { ...item, focus, position: focus === "original" ? item.position : FOCUS_POSITION[focus] }
                                      : item,
                                  ),
                                );
                              }}
                            >
                              <option value="original">Original</option>
                              <option value="arriba">Arriba</option>
                              <option value="centro">Centro</option>
                              <option value="abajo">Abajo</option>
                            </select>
                          </label>
                          <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            Texto alternativo ES
                            <input
                              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={photo.es}
                              onChange={(event) => setGallery(gallery.key, photos.map((item) => (item.id === photo.id ? { ...item, es: event.target.value } : item)))}
                            />
                          </label>
                          <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            Texto alternativo EN
                            <input
                              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
                              value={photo.en}
                              onChange={(event) => setGallery(gallery.key, photos.map((item) => (item.id === photo.id ? { ...item, en: event.target.value } : item)))}
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                  <label className="mt-4 inline-flex cursor-pointer border border-border px-3 py-2 text-xs uppercase tracking-[0.14em]">
                    Agregar foto
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => void onPickGalleryImage(gallery, null, event.target.files?.[0])} />
                  </label>
                </div>
              );
            })}
          </section>
        ))}
      </div>

      <div className="sticky bottom-4 mt-8 flex justify-end">
        <Button variant="brand" className="shadow-lg" onClick={() => void save()} disabled={!dirty || saving}>
          {saving ? "Guardando..." : "Guardar cambios"}
        </Button>
      </div>
    </div>
  );
}
