import { describe, expect, it } from "vitest";
import { parseCatalog } from "./catalog-csv";

const header = "edificio,piso,espacio,tipo,lat,lng";

describe("parseCatalog", () => {
  it("lee filas válidas", () => {
    const { rows, errors } = parseCatalog(`${header}\nA,,,,9.02,-79.5\nA,Piso 1,"Aula 1, norte",aula,,`);
    expect(errors).toEqual([]);
    expect(rows[1].space).toBe("Aula 1, norte");
    expect(rows[0].lat).toBe("9.02");
  });
  it("informa la fila con tipo inválido", () => {
    const { rows, errors } = parseCatalog(`${header}\nA,Piso 1,X,bodega,,`);
    expect(rows).toEqual([]);
    expect(errors[0]).toContain("Fila 2");
  });
  it("rechaza encabezados distintos", () => {
    expect(parseCatalog("a,b\n1,2").errors).toHaveLength(1);
  });
});
