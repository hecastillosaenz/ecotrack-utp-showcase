import { splitCsvLine } from "./catalog-csv";

const LABELS = ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "none"];
const KINDS = ["clara", "ambigua", "sin_incidencia"];
const SOURCES = ["campus", "equivalente", "publica"];
export const MANIFEST_HEADERS = "image_id,file,label,kind,source";

export type ManifestRow = { imageId: string; file: string; label: string; kind: string; source: string };

function rowProblem({ imageId, file, label, kind, source }: ManifestRow): string | null {
  if (!imageId || !file) return "falta image_id o file";
  if (!LABELS.includes(label)) return `label inválida "${label}"`;
  if (!KINDS.includes(kind)) return `kind inválido "${kind}"`;
  if (!source) return "falta el origen (source)";
  return SOURCES.includes(source) ? null : `source inválido "${source}"`;
}

export function parseManifest(csv: string): { rows: ManifestRow[]; errors: string[] } {
  const [header = "", ...lines] = csv.split(/\r?\n/);
  if (header.trim() !== MANIFEST_HEADERS) {
    return { rows: [], errors: [`Encabezados esperados: ${MANIFEST_HEADERS}`] };
  }
  const rows: ManifestRow[] = [];
  const errors: string[] = [];
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const [imageId = "", file = "", label = "", kind = "", source = ""] = splitCsvLine(line);
    const row = { imageId, file, label, kind, source };
    const problem = rowProblem(row);
    if (problem) errors.push(`Fila ${index + 2}: ${problem}`);
    else rows.push(row);
  });
  return { rows, errors };
}

/** Composición mínima del banco (HU-37). */
export function bankProblems(rows: ManifestRow[]): string[] {
  const count = (kind: string) => rows.filter((r) => r.kind === kind).length;
  const problems: string[] = [];
  if (rows.length < 5) problems.push(`Se necesitan al menos 5 imágenes (hay ${rows.length}).`);
  if (count("clara") < 3) problems.push("Se necesitan al menos 3 casos claros.");
  if (count("ambigua") < 1) problems.push("Falta 1 caso ambiguo.");
  if (count("sin_incidencia") < 1) problems.push("Falta 1 caso sin incidencia clara.");
  return problems;
}
