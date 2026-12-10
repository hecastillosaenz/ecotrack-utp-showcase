"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { campusLocations, incidentEvents, incidentPhotos, incidents } from "@/db/schema";
import { action } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { CATEGORIES } from "@/lib/domain/categories";
import { MAX_UPLOAD_BYTES, isPhotoKeyFor, newPhotoKey } from "@/lib/domain/photo";
import { computePriority } from "@/lib/domain/priority";
import { AccessError, UserError } from "@/lib/errors";
import { findDuplicates } from "@/lib/queries/incidents";
import { loadPriorityRules } from "@/lib/queries/priority-rules";
import { getUploadUrl, objectSize } from "@/lib/storage";

export async function requestPhotoUpload(incidentId: string) {
  return action(async () => {
    const user = await requireUser("student");
    const id = z.uuid().parse(incidentId);
    const [existing] = await db.select().from(incidents).where(eq(incidents.id, id));
    if (existing && (existing.reporterId !== user.id || existing.status !== "received")) {
      throw new AccessError();
    }
    const photoKey = newPhotoKey(id);
    return { photoKey, url: await getUploadUrl(photoKey, "image/jpeg") };
  }, "No se pudo subir la foto. Inténtalo de nuevo.");
}

const inputSchema = z.object({
  id: z.uuid(),
  clientRequestId: z.uuid(),
  category: z.enum(CATEGORIES),
  categorySuggested: z.enum(CATEGORIES).nullable(),
  description: z.string().trim().max(280),
  locationId: z.uuid(),
  hasRisk: z.boolean(),
  photoKey: z.string(),
});
export type CreateIncidentInput = z.infer<typeof inputSchema>;

async function findByRequest(clientRequestId: string, userId: string) {
  const [row] = await db
    .select({ id: incidents.id, code: incidents.code, reporterId: incidents.reporterId })
    .from(incidents)
    .where(eq(incidents.clientRequestId, clientRequestId));
  if (row && row.reporterId !== userId) throw new AccessError();
  return row && { id: row.id, code: row.code };
}

async function validate(data: CreateIncidentInput) {
  if (!isPhotoKeyFor(data.photoKey, data.id)) throw new UserError("La foto no es válida.");
  const size = await objectSize(data.photoKey);
  if (size === null || size > MAX_UPLOAD_BYTES) throw new UserError("La foto no es válida.");
  const [location] = await db
    .select()
    .from(campusLocations)
    .where(eq(campusLocations.id, data.locationId));
  if (!location) throw new UserError("Elige una ubicación válida.");
  return location;
}

export async function createIncident(input: CreateIncidentInput) {
  return action(async () => {
    const user = await requireUser("student");
    const data = inputSchema.parse(input);
    // Reintento con el mismo id de solicitud: se devuelve lo ya creado (HU-21).
    const existing = await findByRequest(data.clientRequestId, user.id);
    if (existing) return existing;

    const location = await validate(data);
    const suggestion = computePriority(
      { category: data.category, locationType: location.type, hasRisk: data.hasRisk, ageHours: 0 },
      await loadPriorityRules(),
    );

    const created = await db.transaction(async (tx) => {
      const { photoKey, categorySuggested, description, ...fields } = data;
      const [incident] = await tx
        .insert(incidents)
        .values({
          ...fields,
          reporterId: user.id,
          description: description || null,
          categorySuggested,
          categoryCorrected: categorySuggested !== null && categorySuggested !== data.category,
          suggestedPriority: suggestion.priority,
          suggestedPriorityReason: suggestion.reason,
        })
        .onConflictDoNothing({ target: incidents.clientRequestId })
        .returning({ id: incidents.id, code: incidents.code });
      if (!incident) return null;
      await tx.insert(incidentPhotos).values({ incidentId: incident.id, storageKey: photoKey, kind: "report" });
      const event = { incidentId: incident.id, actorId: user.id };
      await tx.insert(incidentEvents).values({ ...event, type: "created", toStatus: "received" });
      await tx
        .insert(incidentEvents)
        .values({ ...event, type: "priority_suggested", payload: suggestion });
      return incident;
    });

    return created ?? (await findByRequest(data.clientRequestId, user.id))!;
  }, "No se pudo enviar. Tu reporte sigue aquí; inténtalo de nuevo.");
}

/** `incidentId` es el reporte en curso: tras un envío sin respuesta no debe avisar de sí mismo. */
export async function checkDuplicate(incidentId: string, locationId: string, category: string) {
  return action(async () => {
    const user = await requireUser("student");
    const [match] = await findDuplicates(
      z.uuid().parse(locationId),
      z.enum(CATEGORIES).parse(category),
      z.uuid().parse(incidentId),
    );
    if (!match) return null;
    // De un reporte ajeno solo se muestra código, estado y fecha.
    const { reporterId, id, ...rest } = match;
    return { ...rest, ownId: reporterId === user.id ? id : null };
  });
}
