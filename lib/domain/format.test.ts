import { describe, expect, it } from "vitest";
import { ageLabel, durationLabel, formatDateTime, initials } from "./format";

const now = new Date("2026-12-02T17:00:00Z");

describe("formato", () => {
  it("muestra el mes en letras y la hora de Panamá", () => {
    expect(formatDateTime(now)).toMatch(/2 dic.*2026.*12:00/);
  });
  it("antigüedad y duración", () => {
    expect(ageLabel(new Date("2026-11-29T17:00:00Z"), now)).toBe("hace 3 d");
    expect(durationLabel(63)).toBe("2.6 d");
    expect(durationLabel(null)).toBe("—");
  });
});

describe("iniciales", () => {
  it("toma la primera letra de la primera y la última palabra", () => {
    expect(initials("Isaac Bernal")).toBe("IB");
    expect(initials("Ismael Ramos")).toBe("IR");
    expect(initials("Helio Castillo")).toBe("HC");
    expect(initials("  ana  ")).toBe("A");
    expect(initials("")).toBe("?");
  });
});

