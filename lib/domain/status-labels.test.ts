import { describe, expect, it } from "vitest";
import { PROGRESS_STEPS, progressStep, STATUSES } from "./status-labels";

describe("progressStep", () => {
  it("recorre el camino normal de 0 a 4", () => {
    expect(PROGRESS_STEPS.map((s) => progressStep(s))).toEqual([0, 1, 2, 3, 4]);
  });
  it("reabierto vuelve a En atención", () => {
    expect(progressStep("reopened")).toBe(3);
  });
  it("duplicado y cancelado no tienen camino", () => {
    expect(progressStep("duplicate")).toBeNull();
    expect(progressStep("cancelled")).toBeNull();
  });
  it("todo estado tiene respuesta definida", () => {
    for (const s of STATUSES) expect(progressStep(s) === null || progressStep(s)! >= 0).toBe(true);
  });
});
