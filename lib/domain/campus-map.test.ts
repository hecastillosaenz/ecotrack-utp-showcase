import { describe, expect, it } from "vitest";
import { frameCampus, markerSummary, project, shortName, spreadMarkers, tileUrl } from "./campus-map";

const campus = [
  { lat: 9.024, lng: -79.53181 },
  { lat: 9.022, lng: -79.53204 },
  { lat: 9.0237, lng: -79.5336 },
  { lat: 9.02467, lng: -79.5344 },
  { lat: 9.02007, lng: -79.53273 },
];

describe("mapa", () => {
  it("usa la prioridad más alta presente y cuenta los casos", () => {
    expect(markerSummary([{ priority: "P3" }, { priority: "P1" }, { priority: "P3" }])).toEqual({ total: 3, top: "P1" });
    expect(markerSummary([])).toEqual({ total: 0, top: null });
  });
  it("proyecta a Web Mercator con valores conocidos", () => {
    expect(project({ lat: 0, lng: 0 }, 0)).toEqual({ x: 128, y: 128 });
    expect(project({ lat: 0, lng: -180 }, 1)).toEqual({ x: 0, y: 256 });
    expect(project({ lat: 0, lng: 180 }, 1).x).toBe(512);
  });
  it("no hay encuadre sin puntos", () => {
    expect(frameCampus([])).toBeNull();
  });
  it("encuadra los edificios con margen y las teselas sobran por los cuatro lados", () => {
    const frame = frameCampus(campus)!;
    for (const point of campus) {
      const { x, y } = frame.place(point);
      expect(x).toBeGreaterThanOrEqual(79.9);
      expect(x).toBeLessThanOrEqual(frame.width - 79.9);
      expect(y).toBeGreaterThanOrEqual(129.9);
      expect(y).toBeLessThanOrEqual(frame.height - 59.9);
    }
    expect(Math.min(...frame.tiles.map((t) => t.left))).toBeLessThan(-800);
    expect(Math.min(...frame.tiles.map((t) => t.top))).toBeLessThan(-400);
    expect(Math.max(...frame.tiles.map((t) => t.left + 256))).toBeGreaterThan(frame.width + 800);
    expect(Math.max(...frame.tiles.map((t) => t.top + 256))).toBeGreaterThan(frame.height + 400);
  });
  it("separa los marcadores que se taparían y no toca los demás", () => {
    const [a, b, far] = spreadMarkers([{ x: 100, y: 100 }, { x: 140, y: 180 }, { x: 600, y: 100 }]);
    expect(b.x - a.x).toBeCloseTo(130);
    expect([a.y, b.y]).toEqual([100, 180]);
    expect(far).toEqual({ x: 600, y: 100 });
    const apart = [{ x: 0, y: 0 }, { x: 10, y: 200 }];
    expect(spreadMarkers(apart)).toEqual(apart);
  });
  it("arma la dirección de la tesela", () => {
    expect(tileUrl(18, { x: 1, y: 2, left: 0, top: 0 })).toBe("https://tile.openstreetmap.org/18/1/2.png");
  });
  it("acorta los nombres de los edificios", () => {
    expect(shortName("Edificio No. 3")).toBe("Edificio 3");
    expect(shortName("Edificio de Laboratorios de Investigación e Innovación")).toBe("Laboratorios");
    expect(shortName("Edificio de Facilidades Estudiantiles")).toBe("Facilidades");
    expect(shortName("Edificio Administrativo")).toBe("Administrativo");
    expect(shortName("Biblioteca")).toBe("Biblioteca");
  });
});
