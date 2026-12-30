export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;
export const OFFER_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const SITE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export const PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const DOCUMENT_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"] as const;

export type UploadKind = "artist-photos" | "artist-documents" | "offer-images" | "site-images";

const LIMITS: Record<UploadKind, { maxBytes: number; mimes: readonly string[]; photo: boolean }> = {
  "artist-photos": { maxBytes: PHOTO_MAX_BYTES, mimes: PHOTO_MIME_TYPES, photo: true },
  "artist-documents": { maxBytes: DOCUMENT_MAX_BYTES, mimes: DOCUMENT_MIME_TYPES, photo: false },
  "offer-images": { maxBytes: OFFER_IMAGE_MAX_BYTES, mimes: PHOTO_MIME_TYPES, photo: true },
  "site-images": { maxBytes: SITE_IMAGE_MAX_BYTES, mimes: PHOTO_MIME_TYPES, photo: true },
};

function extensionOf(name: string) {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
}

export function mimeFromFile(file: File) {
  if (file.type) return file.type;
  const ext = extensionOf(file.name);
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "pdf") return "application/pdf";
  return "";
}

export function formatMb(bytes: number) {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

export function validateUpload(kind: UploadKind, file: File, tr: (es: string, en: string) => string) {
  const limit = LIMITS[kind];
  const mime = mimeFromFile(file);
  if (!limit.mimes.includes(mime)) {
    return limit.photo
      ? tr("Usa una imagen JPG, PNG o WEBP.", "Use a JPG, PNG or WEBP image.")
      : tr("Usa un PDF o una imagen JPG, PNG o WEBP.", "Use a PDF or a JPG, PNG or WEBP image.");
  }
  if (file.size > limit.maxBytes) {
    return tr(
      `El archivo supera el máximo de ${formatMb(limit.maxBytes)}.`,
      `The file is larger than the ${formatMb(limit.maxBytes)} limit.`,
    );
  }
  return null;
}

export async function compressPhotoIfNeeded(file: File, maxBytes = PHOTO_MAX_BYTES) {
  const mime = mimeFromFile(file);
  if (!PHOTO_MIME_TYPES.includes(mime as (typeof PHOTO_MIME_TYPES)[number])) return file;
  if (file.size <= maxBytes && file.size <= 1.5 * 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxEdge = 2400;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return file;
    }
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], name, { type: "image/jpeg", lastModified: Date.now() });
  } catch {
    return file;
  }
}

export async function prepareUpload(kind: UploadKind, file: File, tr: (es: string, en: string) => string) {
  const limit = LIMITS[kind];
  const prepared = limit.photo ? await compressPhotoIfNeeded(file, limit.maxBytes) : file;
  const error = validateUpload(kind, prepared, tr);
  return { file: prepared, error };
}
