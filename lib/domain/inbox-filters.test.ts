import { describe, expect, it } from "vitest";
import { hrefWith, inboxParams } from "./inbox-filters";

describe("filtros de la bandeja", () => {
  it("ignora valores inválidos", () => {
    expect(inboxParams.parse({ category: "C9", priority: "P1" })).toMatchObject({
      category: undefined,
      priority: "P1",
    });
  });
  it("acepta las pestañas nuevas, la búsqueda y la vista; ignora lo inválido", () => {
    expect(inboxParams.parse({ tab: "vencidas", q: "  ECO-0044 ", vista: "tabla" })).toMatchObject({
      tab: "vencidas",
      q: "ECO-0044",
      vista: "tabla",
    });
    expect(inboxParams.parse({ tab: "otra", q: "   ", vista: "x" })).toMatchObject({
      tab: undefined,
      q: undefined,
      vista: undefined,
    });
    expect(inboxParams.parse({ q: "x".repeat(61) }).q).toBeUndefined();
  });
  it("cuántas mostrar: desde 48; lo inválido se ignora", () => {
    expect(inboxParams.parse({ ver: "96" }).ver).toBe(96);
    for (const ver of [undefined, "10", "-48", "48.5", "x", ["96", "144"]]) {
      expect(inboxParams.parse({ ver }).ver).toBeUndefined();
    }
  });
  it("arma la URL sin los vacíos", () => {
    expect(hrefWith("/m", { a: "1", b: undefined })).toBe("/m?a=1");
    expect(hrefWith("/m", {})).toBe("/m");
  });
});
