import { describe, expect, it } from "vitest";
import { ancestry, findPlace, nearestBuilding, type LocationNode } from "./locations";

const node = (n: Partial<LocationNode> & { id: string }): LocationNode => ({
  parentId: null,
  level: "building",
  name: n.id,
  type: null,
  lat: null,
  lng: null,
  ...n,
});

const nodes = [
  node({ id: "A", lat: 9.0, lng: -79.5 }),
  node({ id: "B", lat: 9.1, lng: -79.5 }),
  node({ id: "A1", parentId: "A", level: "floor" }),
];

describe("ubicaciones", () => {
  it("arma la ruta desde el edificio", () => {
    expect(ancestry(nodes, "A1").map((n) => n.id)).toEqual(["A", "A1"]);
  });
  it("elige el edificio más cercano", () => {
    expect(nearestBuilding(nodes, 9.09, -79.5)?.id).toBe("B");
  });

  it("encuentra un lugar por nombre y devuelve null si falta alguno", () => {
    const tree = [
      node({ id: "b", name: "Edificio X" }),
      node({ id: "f", name: "Piso 1", parentId: "b", level: "floor" }),
      node({ id: "s", name: "Aula 101", parentId: "f", level: "space" }),
    ];
    expect(findPlace(tree, "Edificio X", "Piso 1", "Aula 101")?.id).toBe("s");
    expect(findPlace(tree, "Edificio X", "Piso 2", "Aula 101")).toBeNull();
    expect(findPlace(tree, "Otro", "Piso 1", "Aula 101")).toBeNull();
  });
});
