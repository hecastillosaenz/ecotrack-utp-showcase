/**
 * Quita de un JPEG los segmentos APP1–APP15 y comentarios (EXIF, XMP, GPS) sin recomprimir.
 * Devuelve null si no es un JPEG.
 */
export function stripJpegMetadata(data: Uint8Array): Uint8Array | null {
  if (data[0] !== 0xff || data[1] !== 0xd8) return null;
  const parts: Uint8Array[] = [data.subarray(0, 2)];
  let offset = 2;
  while (offset + 4 <= data.length && data[offset] === 0xff) {
    const marker = data[offset + 1];
    if (marker === 0xda) break; // empieza la imagen
    const end = offset + 2 + ((data[offset + 2] << 8) | data[offset + 3]);
    const metadata = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (!metadata) parts.push(data.subarray(offset, end));
    offset = end;
  }
  parts.push(data.subarray(offset));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((at, part) => (out.set(part, at), at + part.length), 0);
  return out;
}
