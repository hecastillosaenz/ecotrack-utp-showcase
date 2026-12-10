import { describe, expect, it } from "vitest";
import { buildingTable, toCsv, weeklySeries } from "./analytics";
import { categoriesForOds, CATEGORY_ODS } from "./categories";

const now = new Date("2026-12-02T12:00:00Z");
const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000);

describe("tendencia semanal", () => {
  it("8 semanas dan 8 puntos y separa el período anterior", () => {
    const series = weeklySeries([daysAgo(1), daysAgo(2), daysAgo(55), daysAgo(57), daysAgo(200)], 8, now);
    expect(series).toHaveLength(8);
    expect(series[7].actual).toBe(2);
    expect(series[0].actual).toBe(1);
    expect(series[7].anterior).toBe(1);
  });
});

describe("ODS y CSV", () => {
  it("C5 cuenta para los ODS 6 y 11", () => {
    expect(CATEGORY_ODS.C5).toEqual([6, 11]);
    expect(categoriesForOds(6)).toEqual(["C1", "C5"]);
  });
  it("escapa comas, comillas y fórmulas", () => {
    expect(toCsv([{ a: 'x,"y"', b: "=1", is_synthetic: true }])).toBe('a,b,is_synthetic\n"x,""y""",\'=1,true');
  });
});

describe("tabla por edificio", () => {
  const row = (building: string, category: "C1" | "C2", total: number, resolved: number, onTime: number) => ({ building, category, total, resolved, onTime });

  it("agrupa, suma subtotales y ordena de mayor a menor", () => {
    const table = buildingTable([row("A", "C1", 1, 1, 0), row("B", "C1", 2, 1, 1), row("B", "C2", 3, 2, 2)]);
    expect(table.buildings.map((b) => b.name)).toEqual(["B", "A"]);
    expect(table.buildings[0]).toMatchObject({ total: 5, resolved: 3, onTime: 3 });
    expect(table.buildings[0].categories.map((c) => c.category)).toEqual(["C2", "C1"]);
    expect(table.total).toEqual({ total: 6, resolved: 4, onTime: 3 });
  });

  it("une las filas reales y de ejemplo de una misma categoría", () => {
    const table = buildingTable([row("A", "C1", 1, 1, 1), row("A", "C1", 2, 0, 0)]);
    expect(table.buildings[0].categories).toEqual([{ category: "C1", total: 3, resolved: 1, onTime: 1 }]);
  });
});
