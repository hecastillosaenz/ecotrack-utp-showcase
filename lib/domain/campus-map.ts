import type { Priority } from "./priority";

export type GeoPoint = { lat: number; lng: number };
export type Position = { x: number; y: number };

const TILE = 256;

/** Web Mercator (la proyección de OpenStreetMap): píxel global a un nivel de zoom. */
export function project({ lat, lng }: GeoPoint, zoom: number): Position {
  const scale = TILE * 2 ** zoom;
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

export type MapTile = { x: number; y: number; left: number; top: number };
export type CampusFrame = {
  zoom: number;
  width: number;
  height: number;
  tiles: MapTile[];
  place: (point: GeoPoint) => Position;
};

// El marcador crece hacia arriba desde su punto, por eso el margen superior es mayor.
const MARGIN = { x: 80, top: 130, bottom: 60 };
// Teselas de más para cubrir la pantalla alrededor del encuadre (y bajo el panel).
const BLEED = { x: 900, y: 450 };

/**
 * Rectángulo que contiene los puntos con margen, en píxeles del zoom dado. La pantalla lo escala
 * para que quepa; las teselas se extienden más allá de sus bordes. Sin puntos no hay encuadre.
 */
export function frameCampus(points: GeoPoint[], zoom = 18): CampusFrame | null {
  if (points.length === 0) return null;
  const px = points.map((p) => project(p, zoom));
  const left = Math.min(...px.map((p) => p.x)) - MARGIN.x;
  const top = Math.min(...px.map((p) => p.y)) - MARGIN.top;
  const width = Math.max(...px.map((p) => p.x)) + MARGIN.x - left;
  const height = Math.max(...px.map((p) => p.y)) + MARGIN.bottom - top;
  const tiles: MapTile[] = [];
  for (let y = Math.floor((top - BLEED.y) / TILE); y <= Math.floor((top + height + BLEED.y) / TILE); y++) {
    for (let x = Math.floor((left - BLEED.x) / TILE); x <= Math.floor((left + width + BLEED.x) / TILE); x++) {
      tiles.push({ x, y, left: x * TILE - left, top: y * TILE - top });
    }
  }
  const place = (point: GeoPoint) => {
    const { x, y } = project(point, zoom);
    return { x: x - left, y: y - top };
  };
  return { zoom, width, height, tiles, place };
}

/** Separa en horizontal los marcadores que se taparían (edificios muy juntos). */
export function spreadMarkers(positions: Position[], box = { width: 130, height: 140 }): Position[] {
  const out = positions.map((p) => ({ ...p }));
  for (let pass = 0; pass < 5; pass++) {
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j].x - out[i].x;
        const overlap = box.width - Math.abs(dx);
        if (overlap <= 0.5 || Math.abs(out[j].y - out[i].y) >= box.height) continue;
        const side = dx < 0 ? -1 : 1;
        out[i].x -= (side * overlap) / 2;
        out[j].x += (side * overlap) / 2;
      }
    }
  }
  return out;
}

export const tileUrl = (zoom: number, tile: MapTile) => `https://tile.openstreetmap.org/${zoom}/${tile.x}/${tile.y}.png`;

/** "Edificio de Laboratorios de …" → "Laboratorios"; "Edificio No. 3" → "Edificio 3". */
export function shortName(name: string): string {
  const numbered = name.match(/^Edificio No\. (\d+)$/);
  if (numbered) return `Edificio ${numbered[1]}`;
  return name.replace(/^Edificio (de )?/, "").split(" ")[0];
}

export function markerSummary(items: { priority: Priority }[]) {
  // "P1" < "P2": el menor es el más urgente.
  const top = items.map((i) => i.priority).sort()[0] ?? null;
  return { total: items.length, top };
}
