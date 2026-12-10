import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseCatalog } from "./catalog-csv";
import { parseManifest } from "./manifest";
import { exiftoolArgs, locationProblems, parsePhotoMetadata, toManifest } from "./photo-metadata";

const photos = parsePhotoMetadata(readFileSync("data/photos-utp.csv", "utf8"));
const catalog = parseCatalog(readFileSync("data/campus_locations.utp.csv", "utf8"));

describe("fotos de prueba de la UTP", () => {
  it("el archivo y el catálogo son válidos", () => {
    expect(photos.errors).toEqual([]);
    expect(catalog.errors).toEqual([]);
    expect(photos.rows).toHaveLength(16);
  });

  it("cada foto apunta a un lugar del catálogo", () => {
    expect(locationProblems(photos.rows, catalog.rows)).toEqual([]);
  });

  it("detecta un lugar inexistente", () => {
    const bad = { ...photos.rows[0], space: "Aula 999" };
    expect(locationProblems([bad], catalog.rows)).toHaveLength(1);
  });

  it("smoke/manifest.csv coincide con la tabla", () => {
    expect(readFileSync("smoke/manifest.csv", "utf8")).toBe(toManifest(photos.rows));
    expect(parseManifest(toManifest(photos.rows)).errors).toEqual([]);
  });

  it("los metadatos llevan la nota de sintético y no inventan GPS", () => {
    const args = exiftoolArgs(photos.rows[0]).join("\n");
    expect(args).toContain("sintéticas");
    expect(args).not.toMatch(/GPS/i);
    expect(args).toContain("DateTimeOriginal=2026:11:03 09:07:00");
  });
});
