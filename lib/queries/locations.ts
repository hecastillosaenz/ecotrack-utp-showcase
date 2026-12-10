import { asc } from "drizzle-orm";
import { db } from "@/db";
import { campusLocations } from "@/db/schema";
import { ancestry, type LocationNode } from "@/lib/domain/locations";

export function loadLocations(): Promise<LocationNode[]> {
  return db
    .select({
      id: campusLocations.id,
      parentId: campusLocations.parentId,
      level: campusLocations.level,
      name: campusLocations.name,
      type: campusLocations.type,
      lat: campusLocations.lat,
      lng: campusLocations.lng,
    })
    .from(campusLocations)
    .orderBy(asc(campusLocations.sortOrder), asc(campusLocations.name));
}

export const locationLabel = (nodes: LocationNode[], id: string) =>
  ancestry(nodes, id)
    .map((n) => n.name)
    .join(" · ");
