import { describe, expect, it } from "vitest";
import { MANIFEST_HEADERS, bankProblems, parseManifest } from "./manifest";

const ok = [
  "1,a.jpg,C1,clara,campus",
  "2,b.jpg,C2,clara,campus",
  "3,c.jpg,C3,clara,publica",
  "4,d.jpg,C6,ambigua,equivalente",
  "5,e.jpg,none,sin_incidencia,campus",
];

describe("manifiesto", () => {
  it("acepta el banco mínimo", () => {
    const { rows, errors } = parseManifest([MANIFEST_HEADERS, ...ok].join("\n"));
    expect(errors).toEqual([]);
    expect(bankProblems(rows)).toEqual([]);
  });
  it("señala la fila sin origen", () => {
    expect(parseManifest(`${MANIFEST_HEADERS}\n1,a.jpg,C1,clara,`).errors[0]).toMatch(/Fila 2.*origen/);
  });
  it("exige 5 imágenes y las tres clases", () => {
    expect(bankProblems([]).length).toBe(4);
  });
});
