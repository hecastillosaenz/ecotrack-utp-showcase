import { describe, expect, it } from "vitest";
import { callCost, reachedThresholds } from "./ai-budget";

describe("gasto de IA", () => {
  it("calcula el costo por millón de tokens", () => {
    expect(callCost(1_000_000, 500_000, { input: 1, output: 6 })).toBe(4);
  });
  it("marca 80 % y 100 %", () => {
    expect(reachedThresholds(3.9, 5)).toEqual([]);
    expect(reachedThresholds(4.05, 5)).toEqual([80]);
    expect(reachedThresholds(5, 5)).toEqual([80, 100]);
  });
});
