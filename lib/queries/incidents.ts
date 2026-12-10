import { and, asc, desc, eq, gte, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { incidentEvents, incidentPhotos, incidents, users } from "@/db/schema";
import type { Category } from "@/lib/domain/categories";
import { CLOSED_STATUSES, STATUSES } from "@/lib/domain/status-labels";

const OPEN = STATUSES.filter((s) => !CLOSED_STATUSES.includes(s));

/** Abiertas, misma categoría y lugar, últimas 72 h (HU-66). Sin datos de quien reportó. */
export function findDuplicates(locationId: string, category: Category, excludeId?: string) {
  return db
    .select({
      id: incidents.id,
      code: incidents.code,
      status: incidents.status,
      createdAt: incidents.createdAt,
      reporterId: incidents.reporterId,
    })
    .from(incidents)
    .where(
      and(
        eq(incidents.locationId, locationId),
        eq(incidents.category, category),
        inArray(incidents.status, OPEN),
        gte(incidents.createdAt, sql`now() - interval '72 hours'`),
        excludeId ? ne(incidents.id, excludeId) : undefined,
      ),
    )
    .orderBy(asc(incidents.createdAt));
}

export function listMyReports(userId: string) {
  return db.select().from(incidents).where(eq(incidents.reporterId, userId)).orderBy(desc(incidents.createdAt));
}

export function getPhotos(incidentId: string) {
  return db
    .select()
    .from(incidentPhotos)
    .where(eq(incidentPhotos.incidentId, incidentId))
    .orderBy(asc(incidentPhotos.createdAt));
}

export function getTimeline(incidentId: string) {
  return db
    .select({
      id: incidentEvents.id,
      type: incidentEvents.type,
      fromStatus: incidentEvents.fromStatus,
      toStatus: incidentEvents.toStatus,
      note: incidentEvents.note,
      payload: incidentEvents.payload,
      createdAt: incidentEvents.createdAt,
      actorName: users.fullName,
      actorRole: users.role,
    })
    .from(incidentEvents)
    .innerJoin(users, eq(users.id, incidentEvents.actorId))
    .where(eq(incidentEvents.incidentId, incidentId))
    // "created" comparte hora con la prioridad sugerida: va primero.
    .orderBy(asc(incidentEvents.createdAt), sql`${incidentEvents.type} <> 'created'`);
}

export type TimelineEvent = Awaited<ReturnType<typeof getTimeline>>[number];
