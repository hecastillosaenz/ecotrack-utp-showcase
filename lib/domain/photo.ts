export const MAX_INPUT_BYTES = 10 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_SIDE = 1600;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function photoProblem(file: { type: string; size: number }): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return "Usa una imagen JPG, PNG o WebP.";
  if (file.size > MAX_INPUT_BYTES) return "La imagen supera 10 MB.";
  return null;
}

export function fitWithin(width: number, height: number, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export const newPhotoKey = (incidentId: string) => `incidents/${incidentId}/${crypto.randomUUID()}.jpg`;

/** Imagen de relleno de los datos de ejemplo: se reconoce para no mostrarla como si fuera una foto. */
export const sampleKey = (incidentId: string, kind: string) => `incidents/${incidentId}/ejemplo-${kind}.jpg`;

export const isSampleKey = (key: string) => /\/ejemplo-(report|closure)\.jpg$/.test(key);

export function isPhotoKeyFor(key: string, incidentId: string): boolean {
  const [root, owner, file, ...rest] = key.split("/");
  return (
    root === "incidents" && owner === incidentId && rest.length === 0 && /^[0-9a-f-]{36}\.jpg$/.test(file ?? "")
  );
}
