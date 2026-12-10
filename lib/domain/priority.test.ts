import { describe, expect, it } from "vitest";
import { computePriority, matrixPriority } from "./priority";

describe("matriz impacto × urgencia", () => {
  it.each([
    ["alto", "alta", "P1"],
    ["alto", "media", "P2"],
    ["alto", "baja", "P3"],
    ["medio", "alta", "P2"],
    ["medio", "media", "P3"],
    ["medio", "baja", "P4"],
    ["bajo", "alta", "P3"],
    ["bajo", "media", "P4"],
    ["bajo", "baja", "P4"],
  ] as const)("%s × %s = %s", (impact, urgency, expected) => {
    expect(matrixPriority(impact, urgency)).toBe(expected);
  });
});

describe("computePriority", () => {
  const base = { category: "C6", locationType: null, hasRisk: false, ageHours: 0 } as const;

  it("riesgo implica P1 con cualquier combinación", () => {
    const result = computePriority({ ...base, hasRisk: true });
    expect(result.priority).toBe("P1");
    expect(result.reason).toContain("riesgo");
  });
  it("impacto alto y urgencia alta da P1", () => {
    expect(computePriority({ ...base, category: "C1", ageHours: 80 }).priority).toBe("P1");
  });
  it("el tipo de espacio puede subir el impacto", () => {
    expect(computePriority(base).priority).toBe("P4");
    expect(computePriority({ ...base, locationType: "aula" }).priority).toBe("P2");
  });
});
