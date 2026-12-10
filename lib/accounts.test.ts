import { describe, expect, it } from "vitest";
import { ACCOUNTS, SAMPLE_DATA_OWNER } from "./accounts";
import { isInstitutionalEmail } from "./domain/email";

describe("cuentas iniciales", () => {
  it("son institucionales y no se repiten", () => {
    const all = [...ACCOUNTS, SAMPLE_DATA_OWNER];
    expect(all.every((a) => isInstitutionalEmail(a.email))).toBe(true);
    expect(new Set(all.map((a) => a.email)).size).toBe(all.length);
  });

  it("hay dos estudiantes, mantenimiento y autoridad", () => {
    expect(ACCOUNTS.map((a) => a.role)).toEqual(["student", "student", "maintenance", "authority"]);
  });

  it("ningún nombre parece de demostración", () => {
    expect(ACCOUNTS.some((a) => /demo/i.test(a.name))).toBe(false);
  });
});
