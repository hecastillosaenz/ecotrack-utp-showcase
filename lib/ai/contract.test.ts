import { describe, expect, it } from "vitest";
import { aiResultSchema } from "./contract";

const valid = { category: "C2", description: "Bolsas acumuladas.", needs_review: false, reason: null };

describe("contrato de IA", () => {
  it("acepta un JSON válido", () => {
    expect(aiResultSchema.parse(valid)).toEqual(valid);
  });
  it("acepta la categoría de daño en infraestructura (C7)", () => {
    expect(aiResultSchema.safeParse({ ...valid, category: "C7" }).success).toBe(true);
  });
  it("rechaza una categoría inexistente", () => {
    expect(aiResultSchema.safeParse({ ...valid, category: "C8" }).success).toBe(false);
  });
  it("rechaza descripciones de más de 280 caracteres", () => {
    expect(aiResultSchema.safeParse({ ...valid, description: "a".repeat(281) }).success).toBe(false);
  });
});
