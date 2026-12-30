const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export function isAllowedSiteImage(file: File) {
  return ALLOWED.has(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
}

export async function compressSiteImage(file: File, maxEdge: number) {
  if (!isAllowedSiteImage(file)) {
    throw new Error("Usa una imagen JPG, PNG o WEBP.");
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("No se pudo preparar la imagen.");
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!blob) throw new Error("No se pudo comprimir la imagen.");
  return blob;
}

export function siteImageUnoptimized(src: string) {
  return src.startsWith("data:") || src.startsWith("blob:") || src.startsWith("http");
}
