"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { incidentEvents, incidentPhotos, incidents, maintenanceTasks, users } from "@/db/schema";
import { action } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, isPhotoKeyFor, newPhotoKey } from "@/lib/domain/photo";
import { PRIORITIES } from "@/lib/domain/priority";
import { UserError } from "@/lib/errors";
import { getIncident, transition, type Tx } from "@/lib/incident-transition";
import { getConfig } from "@/lib/queries/config";
import { getUploadUrl, objectSize } from "@/lib/storage";

const uuid = z.uuid();
const note = z.string().trim().max(500);

function refresh(id: string) {
  revalidatePath("/mantenimiento");
  revalidatePath(`/mantenimiento/${id}`);
}

const changeSchema = z.object({
  incidentId: uuid,
  // Asignar, resolver y reabrir tienen su propia acción porque exigen más datos.
  toStatus: z.enum(["validated", "in_progress", "duplicate", "cancelled"]),
  note: note.default(""),
  duplicateOf: uuid.optional(),
});

async function checkOriginal(tx: Tx, id: string, originalId: string | undefined) {
  if (!originalId || originalId === id) throw new UserError("Elige la incidencia original.");
  const original = await getIncident(tx, originalId);
  if (original.status === "duplicate") throw new UserError("Elige una incidencia que no sea duplicada.");
}

export async function changeStatus(input: z.input<typeof changeSchema>) {
  return action(async () => {
    const user = await requireUser("maintenance");
    const data = changeSchema.parse(input);
    const terminal = data.toStatus === "duplicate" || data.toStatus === "cancelled";
    if (terminal && !data.note) throw new UserError("Escribe el motivo.");

    await db.transaction(async (tx) => {
      const incident = await getIncident(tx, data.incidentId);
      if (data.toStatus === "duplicate") await checkOriginal(tx, incident.id, data.duplicateOf);
      await transition(tx, {
        id: incident.id,
        from: incident.status,
        to: data.toStatus,
        actorId: user.id,
        note: data.note,
        extra: data.toStatus === "duplicate" ? { duplicateOf: data.duplicateOf } : undefined,
      });
      if (data.toStatus === "in_progress") {
        await tx
          .update(maintenanceTasks)
          .set({ startedAt: new Date(), resolvedAt: null })
          .where(eq(maintenanceTasks.incidentId, incident.id));
      }
    });
    refresh(data.incidentId);
  });
}

const assigneeSchema = z.union([z.object({ userId: uuid }), z.object({ crew: z.string().min(1) })]);

async function resolveAssignee(input: z.infer<typeof assigneeSchema>) {
  if ("crew" in input) {
    const crews = await getConfig<string[]>("crews", []);
    if (!crews.includes(input.crew)) throw new UserError("Elige un responsable de la lista.");
    return { assigneeLabel: input.crew, assigneeId: null };
  }
  const [person] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, input.userId), eq(users.role, "maintenance")));
  if (!person) throw new UserError("Elige un responsable de la lista.");
  return { assigneeLabel: person.fullName, assigneeId: person.id };
}

export async function assign(incidentId: string, assignee: z.input<typeof assigneeSchema>) {
  return action(async () => {
    const user = await requireUser("maintenance");
    const id = uuid.parse(incidentId);
    const task = await resolveAssignee(assigneeSchema.parse(assignee));
    await db.transaction(async (tx) => {
      const incident = await getIncident(tx, id);
      await transition(tx, {
        id,
        from: incident.status,
        to: "assigned",
        actorId: user.id,
        payload: { assignee: task.assigneeLabel },
      });
      await tx
        .insert(maintenanceTasks)
        .values({ incidentId: id, ...task })
        .onConflictDoUpdate({ target: maintenanceTasks.incidentId, set: task });
    });
    refresh(id);
  });
}

export async function requestClosureUpload(incidentId: string) {
  return action(async () => {
    await requireUser("maintenance");
    const id = uuid.parse(incidentId);
    const photoKey = newPhotoKey(id);
    return { photoKey, url: await getUploadUrl(photoKey, "image/jpeg") };
  }, "No se pudo subir la foto. Inténtalo de nuevo.");
}

export async function resolveIncident(incidentId: string, photoKey: string, closureNote: string) {
  return action(async () => {
    const user = await requireUser("maintenance");
    const id = uuid.parse(incidentId);
    const text = note.parse(closureNote);
    const size = isPhotoKeyFor(photoKey ?? "", id) ? await objectSize(photoKey) : null;
    if (size === null || size > MAX_UPLOAD_BYTES) {
      throw new UserError("Agrega la foto de evidencia para poder cerrar.");
    }
    await db.transaction(async (tx) => {
      const incident = await getIncident(tx, id);
      const now = new Date();
      await transition(tx, {
        id,
        from: incident.status,
        to: "resolved",
        actorId: user.id,
        note: text,
        extra: { resolvedAt: now },
      });
      await tx.insert(incidentPhotos).values({ incidentId: id, storageKey: photoKey, kind: "closure" });
      await tx
        .update(maintenanceTasks)
        .set({ resolvedAt: now, closureNote: text || null })
        .where(eq(maintenanceTasks.incidentId, id));
    });
    refresh(id);
  });
}

export async function reopenIncident(incidentId: string, reason: string) {
  return action(async () => {
    const user = await requireUser("maintenance");
    const id = uuid.parse(incidentId);
    const text = note.parse(reason);
    if (!text) throw new UserError("Escribe el motivo.");
    await db.transaction(async (tx) => {
      const incident = await getIncident(tx, id);
      await transition(tx, {
        id,
        from: incident.status,
        to: "reopened",
        actorId: user.id,
        note: text,
        type: "reopened",
        extra: { resolvedAt: null },
      });
    });
    refresh(id);
  });
}

export async function confirmPriority(incidentId: string, priority: string, reason: string) {
  return action(async () => {
    const user = await requireUser("maintenance");
    const id = uuid.parse(incidentId);
    const value = z.enum(PRIORITIES).parse(priority);
    const text = note.parse(reason);
    await db.transaction(async (tx) => {
      const incident = await getIncident(tx, id);
      if (value !== incident.suggestedPriority && !text) throw new UserError("Escribe el motivo del ajuste.");
      // La sugerida no se toca (HU-65).
      await tx
        .update(incidents)
        .set({ confirmedPriority: value, updatedAt: new Date() })
        .where(eq(incidents.id, id));
      await tx.insert(incidentEvents).values({
        incidentId: id,
        actorId: user.id,
        type: "priority_confirmed",
        note: text || null,
        payload: { priority: value },
      });
    });
    refresh(id);
  });
}
