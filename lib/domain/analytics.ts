import { z } from "zod";
import { CATEGORIES, type Category } from "./categories";

export const PERIODS = { "4": "Últimas 4 semanas", "8": "Últimas 8 semanas", "26": "Últimos 6 meses" } as const;

export const dashboardParams = z.object({
  periodo: z.enum(["4", "8", "26"]).catch("8"),
  categoria: z.enum(CATEGORIES).optional().catch(undefined),
  edificio: z.uuid().optional().catch(undefined),
});

const WEEK = 7 * 24 * 3_600_000;

/** Ventanas de 7 días que terminan ahora, junto a las del período anterior (HU-72). */
export function weeklySeries(dates: Date[], weeks: number, now: Date) {
  const points = Array.from({ length: weeks }, (_, i) => ({
    label: new Date(now.getTime() - (weeks - i) * WEEK).toISOString().slice(5, 10).split("-").reverse().join("/"),
    actual: 0,
    anterior: 0,
  }));
  for (const date of dates) {
    const age = Math.floor((now.getTime() - date.getTime()) / WEEK);
    if (age < 0) continue;
    if (age < weeks) points[weeks - 1 - age].actual++;
    else if (age < weeks * 2) points[2 * weeks - 1 - age].anterior++;
  }
  return points;
}

export function toCsv(rows: Record<string, string | number | boolean | null>[]): string {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const cell = (value: unknown) => {
    let text = value === null || value === undefined ? "" : String(value);
    // Evita que una hoja de cálculo interprete el texto como fórmula.
    if (typeof value === "string" && /^[=+\-@]/.test(text)) text = `'${text}`;
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return [headers.join(","), ...rows.map((row) => headers.map((h) => cell(row[h])).join(","))].join("\n");
}

export type Counts = { total: number; resolved: number; onTime: number };

type TableInput = { building: string; category: Category; total: number; resolved: number; onTime: number };

const add = (a: Counts, b: Counts) => ({ total: a.total + b.total, resolved: a.resolved + b.resolved, onTime: a.onTime + b.onTime });
const sum = (items: Counts[]) => items.reduce(add, { total: 0, resolved: 0, onTime: 0 });

/** Agrupa por edificio con subtotales, de mayor a menor. Une las filas reales y de ejemplo de una categoría. */
export function buildingTable(rows: TableInput[]) {
  const buildings = [...new Set(rows.map((r) => r.building))].map((name) => {
    const own = rows.filter((r) => r.building === name);
    const categories = [...new Set(own.map((r) => r.category))]
      .map((category) => ({ category, ...sum(own.filter((r) => r.category === category)) }))
      .toSorted((a, b) => b.total - a.total);
    return { name, categories, ...sum(own) };
  });
  return { buildings: buildings.toSorted((a, b) => b.total - a.total || a.name.localeCompare(b.name, "es")), total: sum(rows) };
}
