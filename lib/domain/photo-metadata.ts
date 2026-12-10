import { splitCsvLine, type CatalogRow } from "./catalog-csv";
import { MANIFEST_HEADERS } from "./manifest";

export const PHOTO_HEADERS =
  "image_id,file,label,kind,source,edificio,piso,espacio,captured_at,original_name";

export type PhotoRow = {
  imageId: string;
  file: string;
  label: string;
  kind: string;
  source: string;
  building: string;
  floor: string;
  space: string;
  capturedAt: string;
  originalName: string;
};

export const SYNTHETIC_NOTE =
  "Ubicación y fecha sintéticas de demostración: la foto original no tenía metadatos.";

const CAPTURED_AT = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;

export function parsePhotoMetadata(csv: string): { rows: PhotoRow[]; errors: string[] } {
  const [header = "", ...lines] = csv.split(/\r?\n/);
  if (header.trim() !== PHOTO_HEADERS) return { rows: [], errors: [`Encabezados esperados: ${PHOTO_HEADERS}`] };
  const rows: PhotoRow[] = [];
  const errors: string[] = [];
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const [imageId = "", file = "", label = "", kind = "", source = "", building = "", floor = "", space = "", capturedAt = "", originalName = ""] =
      splitCsvLine(line);
    const row = { imageId, file, label, kind, source, building, floor, space, capturedAt, originalName };
    const problem = !CAPTURED_AT.test(capturedAt) ? `fecha inválida "${capturedAt}"` : !originalName ? "falta original_name" : null;
    if (problem) errors.push(`Fila ${index + 2}: ${problem}`);
    else rows.push(row);
  });
  return { rows, errors };
}

/** Cada foto debe apuntar a un lugar que existe en el catálogo (edificio · piso · espacio). */
export function locationProblems(rows: PhotoRow[], catalog: CatalogRow[]): string[] {
  const known = new Set(catalog.map((c) => [c.building, c.floor, c.space].join("|")));
  return rows
    .filter((r) => !known.has([r.building, r.floor, r.space].join("|")))
    .map((r) => `${r.imageId}: no existe "${r.building} · ${r.floor} · ${r.space}" en el catálogo`);
}

/** Contenido de smoke/manifest.csv: se deriva de esta tabla para que no se desfasen. */
export function toManifest(rows: PhotoRow[]): string {
  const lines = rows.map((r) => [r.imageId, r.file, r.label, r.kind, r.source].join(","));
  return [MANIFEST_HEADERS, ...lines].join("\n") + "\n";
}

const COUNTRY = { city: "Ciudad de Panamá", state: "Panamá", country: "Panamá" };

/**
 * Argumentos de exiftool. Sin GPS: no hay coordenadas oficiales y unas inventadas
 * parecerían reales. El lugar va como texto y la nota de sintético, en el propio archivo.
 */
export function exiftoolArgs(row: PhotoRow): string[] {
  const place = `${row.building} · ${row.floor} · ${row.space}`;
  const when = row.capturedAt.replace(/-/g, ":") + ":00";
  return [
    "-overwrite_original",
    "-all=",
    "-codedcharacterset=utf8",
    `-DateTimeOriginal=${when}`,
    `-CreateDate=${when}`,
    `-UserComment=${SYNTHETIC_NOTE}`,
    `-XMP-dc:Description=${SYNTHETIC_NOTE} Lugar: ${place}.`,
    "-XMP-dc:Subject=sintético",
    "-XMP-dc:Subject+=demostración",
    `-XMP-iptcCore:Location=${place}`,
    `-XMP-photoshop:City=${COUNTRY.city}`,
    `-XMP-photoshop:State=${COUNTRY.state}`,
    `-XMP-photoshop:Country=${COUNTRY.country}`,
    `-IPTC:City=${COUNTRY.city}`,
    `-IPTC:Province-State=${COUNTRY.state}`,
    `-IPTC:Country-PrimaryLocationName=${COUNTRY.country}`,
  ];
}
