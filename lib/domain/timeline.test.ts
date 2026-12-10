import { describe, expect, it } from "vitest";
import { eventTitle } from "./timeline";

describe("título de evento", () => {
  const event = { type: "status_changed", fromStatus: "validated", toStatus: "assigned", payload: { assignee: "Cuadrilla A" } } as const;
  it("mantenimiento ve estado anterior, nuevo y responsable", () => {
    expect(eventTitle(event, true)).toBe("Validada → Asignada (Cuadrilla A)");
  });
  it("la comunidad ve solo el estado nuevo", () => {
    expect(eventTitle(event, false)).toBe("Asignado");
  });
});
