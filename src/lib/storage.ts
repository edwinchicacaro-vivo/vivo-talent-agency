import { supabase } from "@/lib/supabase/client";

export function storagePathFromValue(bucket: string, value: string) {
  if (!value) return "";
  if (!value.startsWith("http")) return value.replace(/^\/+/, "");
  try {
    const url = new URL(value);
    const markers = [
      `/object/public/${bucket}/`,
      `/object/sign/${bucket}/`,
      `/object/authenticated/${bucket}/`,
      `/${bucket}/`,
    ];
    for (const marker of markers) {
      const index = url.pathname.indexOf(marker);
      if (index >= 0) {
        return decodeURIComponent(url.pathname.slice(index + marker.length));
      }
    }
  } catch {
    return value;
  }
  return value;
}

export async function signedFileUrl(bucket: string, value: string | null | undefined, expiresIn = 3600) {
  if (!value) return null;
  const path = storagePathFromValue(bucket, value);
  if (!path) return value.startsWith("http") ? value : null;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error || !data?.signedUrl) {
    return value.startsWith("http") ? value : null;
  }
  return data.signedUrl;
}

export async function signedFileUrls(bucket: string, values: string[] | null | undefined) {
  const list = values ?? [];
  return Promise.all(list.map((value) => signedFileUrl(bucket, value)));
}

export async function removeStoredFile(bucket: string, value: string) {
  const path = storagePathFromValue(bucket, value);
  if (!path || path.startsWith("http")) return;
  await supabase.storage.from(bucket).remove([path]);
}
