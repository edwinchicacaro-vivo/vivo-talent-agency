"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UnsavedGuard } from "@/components/artist/UnsavedGuard";
import { useAdminAccess } from "@/lib/admin-access";
import { isDemoMode } from "@/lib/demo";
import { compressSiteImage, isAllowedSiteImage } from "@/lib/site-image";
import { DEMO_SITE_CONTENT_KEY, useSiteContent, type SiteContentRow } from "@/lib/site-content";
import { SITE_FIELDS, SITE_PAGES, type SiteField } from "@/lib/site-content-catalog";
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
    return SITE_FIELDS.some((field) => !sameRow(draft[field.key], saved[field.key]));
  }, [draft, pendingFiles, saved]);

  const sections = useMemo(() => {
    const fields = SITE_FIELDS.filter((field) => field.page === page);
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
      const blob = await compressSiteImage(file, field.maxEdge ?? 1920);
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
          const path = `${key.replaceAll(".", "/")}-${Date.now()}.webp`;
          const { error: uploadError } = await supabase.storage.from("site-images").upload(path, blob, {
            contentType: "image/webp",
            upsert: false,
          });
          if (uploadError) throw new Error("No se pudo subir la imagen: " + uploadError.message);
          next[key] = {
            ...next[key],
            key,
            image_url: supabase.storage.from("site-images").getPublicUrl(path).data.publicUrl,
          };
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
        const { error: saveError } = await supabase.from("site_content").upsert(payload, { onConflict: "key" });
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
