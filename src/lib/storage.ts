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

export async function uploadWithProgress(
  bucket: string,
  path: string,
  file: File,
  onProgress: (percent: number) => void,
) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!base || !key || !token) {
    return { error: "Sesión no válida" };
  }
  const encoded = path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return new Promise<{ error: string | null }>((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${base}/storage/v1/object/${bucket}/${encoded}`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", key);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      onProgress(Math.max(1, Math.round((event.loaded / event.total) * 100)));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve({ error: null });
        return;
      }
      resolve({ error: xhr.responseText || `Error ${xhr.status}` });
    };
    xhr.onerror = () => resolve({ error: "No se pudo subir el archivo." });
    xhr.send(file);
  });
}

export async function removeStoredFile(bucket: string, value: string) {
  const path = storagePathFromValue(bucket, value);
  if (!path || path.startsWith("http")) return;
  await supabase.storage.from(bucket).remove([path]);
}
