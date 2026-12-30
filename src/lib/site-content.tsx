"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { isDemoMode } from "@/lib/demo";
import {
  SITE_FIELD_MAP,
  SITE_FIELDS,
  SITE_GALLERIES,
  SITE_GALLERY_MAP,
  parseGallery,
  type GalleryPhoto,
  type SiteField,
} from "@/lib/site-content-catalog";
import { supabase } from "@/lib/supabase/client";

export const DEMO_SITE_CONTENT_KEY = "vivo-site-content";

export type SiteContentRow = {
  key: string;
  value_es: string | null;
  value_en: string | null;
  image_url: string | null;
};

type SiteContentValue = {
  ready: boolean;
  field: (key: string) => SiteField;
  text: (key: string) => { es: string; en: string };
  image: (key: string) => string;
  gallery: (key: string) => GalleryPhoto[];
  rows: Record<string, SiteContentRow>;
  reload: () => Promise<void>;
};

type Snapshot = {
  ready: boolean;
  rows: Record<string, SiteContentRow>;
};

const Ctx = createContext<SiteContentValue | null>(null);
const listeners = new Set<() => void>();

function defaults(): Record<string, SiteContentRow> {
  return Object.fromEntries([
    ...SITE_FIELDS.map((field) => [
      field.key,
      { key: field.key, value_es: field.es, value_en: field.en, image_url: field.image ?? null },
    ]),
    ...SITE_GALLERIES.map((gallery) => [
      gallery.key,
      { key: gallery.key, value_es: JSON.stringify(gallery.photos), value_en: null, image_url: null },
    ]),
  ]);
}

const SERVER_SNAPSHOT: Snapshot = { ready: false, rows: defaults() };
let snapshot: Snapshot = SERVER_SNAPSHOT;
let started = false;

function emit() {
  listeners.forEach((listener) => listener());
}

function readDemoRows(): Record<string, SiteContentRow> {
  const base = defaults();
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(DEMO_SITE_CONTENT_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Record<string, SiteContentRow>;
    return { ...base, ...parsed };
  } catch {
    return base;
  }
}

async function fetchLiveRows(): Promise<Record<string, SiteContentRow>> {
  const base = defaults();
  const { data, error } = await supabase.from("site_content").select("key, value_es, value_en, image_url");
  if (error || !data) return base;
  for (const row of data as SiteContentRow[]) {
    if (!SITE_FIELD_MAP.has(row.key) && !SITE_GALLERY_MAP.has(row.key)) continue;
    base[row.key] = {
      key: row.key,
      value_es: row.value_es,
      value_en: row.value_en,
      image_url: row.image_url,
    };
  }
  return base;
}

async function loadRows() {
  const rows = isDemoMode() ? readDemoRows() : await fetchLiveRows();
  snapshot = { ready: true, rows };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started && typeof window !== "undefined") {
    started = true;
    void loadRows();
    window.addEventListener("storage", (event) => {
      if (!event.key || event.key === DEMO_SITE_CONTENT_KEY) void loadRows();
    });
    window.addEventListener("vivo-site-content", () => {
      void loadRows();
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const value = useMemo<SiteContentValue>(() => {
    function field(key: string) {
      const found = SITE_FIELD_MAP.get(key);
      if (!found) throw new Error(`Campo de sitio desconocido: ${key}`);
      return found;
    }
    return {
      ready: current.ready,
      rows: current.rows,
      reload: loadRows,
      field,
      text(key) {
        const fallback = field(key);
        const row = current.rows[key];
        return {
          es: row?.value_es?.trim() ? row.value_es : fallback.es,
          en: row?.value_en?.trim() ? row.value_en : fallback.en,
        };
      },
      image(key) {
        const fallback = field(key);
        return current.rows[key]?.image_url || fallback.image || "";
      },
      gallery(key) {
        const fallback = SITE_GALLERY_MAP.get(key)?.photos ?? [];
        return parseGallery(current.rows[key]?.value_es, fallback);
      },
    };
  }, [current]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteContent() {
  const value = useContext(Ctx);
  if (!value) {
    const fallback = defaults();
    return {
      ready: false,
      rows: fallback,
      reload: async () => {},
      field(key: string) {
        const found = SITE_FIELD_MAP.get(key);
        if (!found) throw new Error(`Campo de sitio desconocido: ${key}`);
        return found;
      },
      text(key: string) {
        const found = SITE_FIELD_MAP.get(key);
        return { es: found?.es ?? "", en: found?.en ?? "" };
      },
      image(key: string) {
        return SITE_FIELD_MAP.get(key)?.image ?? "";
      },
      gallery(key: string) {
        return SITE_GALLERY_MAP.get(key)?.photos ?? [];
      },
    } satisfies SiteContentValue;
  }
  return value;
}

export function useSiteText(key: string) {
  const { text } = useSiteContent();
  return text(key);
}
