export const SPACE_TYPES = [
  "aula",
  "baño",
  "pasillo",
  "laboratorio",
  "oficina",
  "área_verde",
  "otro",
] as const;

export const CATALOG_HEADERS = ["edificio", "piso", "espacio", "tipo", "lat", "lng"];

export type CatalogRow = {
  building: string;
  floor: string;
  space: string;
  type: string;
  lat: string | null;
  lng: string | null;
};

/** Divide una línea CSV respetando comillas dobles. */
export function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') cell += line[++i];
      else quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(cell.trim());
      cell = "";
    } else cell += char;
  }
  cells.push(cell.trim());
  return cells;
}

const isCoordinate = (value: string) => value === "" || Number.isFinite(Number(value));

export function parseCatalog(csv: string): { rows: CatalogRow[]; errors: string[] } {
  const [header = "", ...lines] = csv.replace(/^﻿/, "").split(/\r?\n/);
  if (splitCsvLine(header).join(",") !== CATALOG_HEADERS.join(",")) {
    return { rows: [], errors: [`Encabezados esperados: ${CATALOG_HEADERS.join(",")}`] };
  }
  const rows: CatalogRow[] = [];
  const errors: string[] = [];
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const [building = "", floor = "", space = "", type = "", lat = "", lng = ""] = splitCsvLine(line);
    const problem = !building
      ? "falta el edificio"
      : space && !floor
        ? "hay espacio sin piso"
        : space && !(SPACE_TYPES as readonly string[]).includes(type)
          ? `tipo inválido "${type}"`
          : !isCoordinate(lat) || !isCoordinate(lng)
            ? "coordenadas inválidas"
            : null;
    if (problem) errors.push(`Fila ${index + 2}: ${problem}`);
    else rows.push({ building, floor, space, type, lat: lat || null, lng: lng || null });
  });
  return { rows, errors };
}
