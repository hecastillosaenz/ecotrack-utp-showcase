export type LocationNode = {
  id: string;
  parentId: string | null;
  level: "building" | "floor" | "space";
  name: string;
  type: string | null;
  lat: number | null;
  lng: number | null;
};

/** Del edificio al nodo dado. */
export function ancestry(nodes: LocationNode[], id: string): LocationNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const path: LocationNode[] = [];
  let node = byId.get(id);
  while (node) {
    path.unshift(node);
    node = node.parentId ? byId.get(node.parentId) : undefined;
  }
  return path;
}

/** Busca edificio → piso → espacio por nombre; null si alguno no existe. */
export function findPlace(nodes: LocationNode[], building: string, floor: string, space: string): LocationNode | null {
  const child = (parent: LocationNode | null, name: string) =>
    nodes.find((n) => n.parentId === (parent?.id ?? null) && n.name === name) ?? null;
  const b = child(null, building);
  const f = b && child(b, floor);
  return f && child(f, space);
}

const toRad = (deg: number) => (deg * Math.PI) / 180;

function haversine(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}

export function nearestBuilding(
  nodes: LocationNode[],
  lat: number,
  lng: number,
): LocationNode | null {
  let best: LocationNode | null = null;
  let bestDistance = Infinity;
  for (const node of nodes) {
    if (node.level !== "building" || node.lat === null || node.lng === null) continue;
    const distance = haversine(lat, lng, node.lat, node.lng);
    if (distance < bestDistance) [best, bestDistance] = [node, distance];
  }
  return best;
}
