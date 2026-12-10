import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { incidentEvents, incidents } from "@/db/schema";
import type { Status } from "./domain/status-labels";
import { canTransition } from "./domain/transitions";
import { UserError } from "./errors";

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function getIncident(tx: Tx, id: string) {
  const [incident] = await tx.select().from(incidents).where(eq(incidents.id, id));
  if (!incident) throw new UserError("La incidencia no existe.");
  return incident;
}

/** Cambia el estado y deja su evento en la misma transacción (HU-49 y HU-50). */
export async function transition(
  tx: Tx,
  { id, from, to, actorId, note, type = "status_changed", payload, extra }: {
    id: string;
    from: Status;
    to: Status;
    actorId: string;
    note?: string;
    type?: string;
    payload?: Record<string, unknown>;
    extra?: Partial<typeof incidents.$inferInsert>;
  },
) {
  if (!canTransition(from, to)) throw new UserError("Ese cambio de estado no está permitido.");
  const updated = await tx
    .update(incidents)
    .set({ ...extra, status: to, updatedAt: new Date() })
    // Condición sobre el estado leído: evita que dos personas apliquen el mismo cambio.
    .where(and(eq(incidents.id, id), eq(incidents.status, from)))
    .returning({ id: incidents.id });
  if (!updated.length) throw new UserError("La incidencia cambió mientras la veías. Recarga.");
  await tx.insert(incidentEvents).values({
    incidentId: id,
    actorId,
    type,
    fromStatus: from,
    toStatus: to,
    note: note || null,
    payload,
  });
}
