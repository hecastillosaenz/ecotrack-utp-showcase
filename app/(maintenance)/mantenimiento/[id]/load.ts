import { and, desc, eq, ne, notInArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { incidents, maintenanceTasks, users } from "@/db/schema";
import { CATEGORY_LABEL } from "@/lib/domain/categories";
import type { Priority } from "@/lib/domain/priority";
import { findDuplicates, getPhotos, getTimeline } from "@/lib/queries/incidents";
import { getConfig } from "@/lib/queries/config";
import { loadLocations, locationLabel } from "@/lib/queries/locations";
import { viewUrlOrNull } from "@/lib/storage";

async function assigneeOptions() {
  const [people, crews] = await Promise.all([
    db.select().from(users).where(eq(users.role, "maintenance")),
    getConfig<string[]>("crews", []),
  ]);
  return [
    ...people.map((p) => ({ value: `user:${p.id}`, label: p.fullName })),
    ...crews.map((c) => ({ value: `crew:${c}`, label: c })),
  ];
}

export async function loadDetail(id: string) {
  const [incident] = await db.select().from(incidents).where(eq(incidents.id, id));
  if (!incident) return null;
  const [photos, events, nodes, [task], candidates, similar, duplicates, assignees, [slaRow]] = await Promise.all([
    getPhotos(id),
    getTimeline(id),
    loadLocations(),
    db.select().from(maintenanceTasks).where(eq(maintenanceTasks.incidentId, id)),
    db
      .select()
      .from(incidents)
      .where(and(ne(incidents.id, id), notInArray(incidents.status, ["duplicate", "cancelled"])))
      .orderBy(desc(incidents.createdAt))
      .limit(100),
    findDuplicates(incident.locationId, incident.category, id),
    db.select({ id: incidents.id, code: incidents.code }).from(incidents).where(eq(incidents.duplicateOf, id)),
    assigneeOptions(),
    // La vista de la bandeja ya calcula prioridad y plazo: así no se duplica la regla.
    db.execute<{ priority: Priority; sla_hours: number; overdue: boolean }>(
      sql`select priority, sla_hours, overdue from inbox where id = ${id}`,
    ),
  ]);
  const similarIds = new Set(similar.map((s) => s.id));
  // Las parecidas encabezan la lista de posibles originales.
  const originals = candidates
    .toSorted((a, b) => Number(similarIds.has(b.id)) - Number(similarIds.has(a.id)))
    .map((c) => ({
      value: c.id,
      label: `${c.code} · ${CATEGORY_LABEL[c.category]} · ${locationLabel(nodes, c.locationId)}`,
    }));
  const original = candidates.find((c) => c.id === incident.duplicateOf);

  return {
    incident,
    place: locationLabel(nodes, incident.locationId),
    task,
    events,
    similar,
    duplicates,
    original,
    assignees,
    originals,
    sla: slaRow ? { priority: slaRow.priority, slaHours: slaRow.sla_hours, overdue: slaRow.overdue } : null,
    photos: await Promise.all(photos.map(async (p) => ({ ...p, url: await viewUrlOrNull(p.storageKey) }))),
  };
}
