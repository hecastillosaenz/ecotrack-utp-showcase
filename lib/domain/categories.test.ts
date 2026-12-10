import { describe, expect, it } from "vitest";
import { CATEGORIES, CATEGORY_LABEL, CATEGORY_ODS } from "./categories";
import { DEFAULT_RULES } from "./priority";

describe("categorías", () => {
  it("son siete y 'Otro' va al final", () => {
    expect(CATEGORIES).toHaveLength(7);
    expect(CATEGORIES.at(-1)).toBe("C6");
    expect(CATEGORY_LABEL.C7).toBe("Daño en infraestructura");
  });

  it("todas tienen nombre, ODS e impacto", () => {
    for (const category of CATEGORIES) {
      expect(CATEGORY_LABEL[category]).toBeTruthy();
      expect(CATEGORY_ODS[category]).toBeDefined();
      expect(DEFAULT_RULES.categoryImpact[category]).toBeDefined();
    }
  });
});
