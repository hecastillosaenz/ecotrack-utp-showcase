import { describe, expect, it } from "vitest";
import { fitWithin, isPhotoKeyFor, newPhotoKey, photoProblem } from "./photo";

describe("fotos", () => {
  it("rechaza PDF y archivos de más de 10 MB", () => {
    expect(photoProblem({ type: "application/pdf", size: 10 })).not.toBeNull();
    expect(photoProblem({ type: "image/jpeg", size: 12 * 1024 * 1024 })).toBe("La imagen supera 10 MB.");
    expect(photoProblem({ type: "image/png", size: 500 })).toBeNull();
  });
  it("limita el lado mayor a 1600 px", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
  it("la clave pertenece a su incidencia", () => {
    const id = "11111111-1111-1111-1111-111111111111";
    expect(isPhotoKeyFor(newPhotoKey(id), id)).toBe(true);
    expect(isPhotoKeyFor(newPhotoKey(id), "otro")).toBe(false);
    expect(isPhotoKeyFor(`incidents/${id}/../x.jpg`, id)).toBe(false);
  });
});
