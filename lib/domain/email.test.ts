import { describe, expect, it } from "vitest";
import { ACCOUNTS } from "../accounts";
import { INSTITUTIONAL_DOMAIN, isInstitutionalEmail } from "./email";

describe("correo institucional", () => {
  it("acepta solo @utp.ac.pa", () => {
    expect(INSTITUTIONAL_DOMAIN).toBe("utp.ac.pa");
    expect(isInstitutionalEmail("ana.perez@utp.ac.pa")).toBe(true);
    expect(isInstitutionalEmail("  Ana.Perez@UTP.AC.PA ")).toBe(true);
  });

  it("rechaza otros dominios y variantes engañosas", () => {
    for (const email of ["x@demo", "x@gmail.com", "x@utp.ac.pa.evil.com", "x@evilutp.ac.pa", "x@@utp.ac.pa", "@utp.ac.pa", "utp.ac.pa"]) {
      expect(isInstitutionalEmail(email), email).toBe(false);
    }
  });

  it("las cuentas iniciales cumplen la regla", () => {
    expect(ACCOUNTS.every((a) => isInstitutionalEmail(a.email))).toBe(true);
  });
});
