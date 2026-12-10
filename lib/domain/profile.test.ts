import { describe, expect, it } from "vitest";
import { isAvatarKeyFor, nameProblem, newAvatarKey, passwordProblem } from "./profile";

const USER = "0b9f4f7e-6a3c-4c4b-9a0e-2d9f6a3c4c4b";

describe("nameProblem", () => {
  it("acepta un nombre normal y recorta espacios", () => {
    expect(nameProblem("  Helio Castillo ")).toBeNull();
  });
  it("rechaza vacío, de una letra o demasiado largo", () => {
    expect(nameProblem("   ")).not.toBeNull();
    expect(nameProblem("H")).not.toBeNull();
    expect(nameProblem("a".repeat(81))).not.toBeNull();
  });
});

describe("passwordProblem", () => {
  it("acepta una contraseña válida", () => {
    expect(passwordProblem("vieja-123", "nueva-clave-1", "nueva-clave-1")).toBeNull();
  });
  it("exige la actual, un mínimo de 8, que sea distinta y que coincida", () => {
    expect(passwordProblem("", "nueva-clave-1", "nueva-clave-1")).toMatch(/actual/);
    expect(passwordProblem("vieja", "corta", "corta")).toMatch(/al menos 8/);
    expect(passwordProblem("misma-clave", "misma-clave", "misma-clave")).toMatch(/distinta/);
    expect(passwordProblem("vieja-123", "nueva-clave-1", "otra-clave-22")).toMatch(/no coinciden/);
  });
});

describe("clave de la foto de perfil", () => {
  it("la clave nueva es de su dueño", () => {
    expect(isAvatarKeyFor(newAvatarKey(USER), USER)).toBe(true);
  });
  it("rechaza la de otro usuario, otras carpetas y rutas con partes extra", () => {
    const key = newAvatarKey(USER);
    expect(isAvatarKeyFor(key, "otro")).toBe(false);
    expect(isAvatarKeyFor(key.replace("avatars", "incidents"), USER)).toBe(false);
    expect(isAvatarKeyFor(`${key}/x`, USER)).toBe(false);
    expect(isAvatarKeyFor(`avatars/${USER}/../${USER}/a.jpg`, USER)).toBe(false);
  });
});
