import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { db } from "..";
import { incidentEvents, incidentPhotos, incidents, referencePhotos } from "../schema";
import { deleteObject, storageConfigured } from "../../lib/storage";

/** Borra incidencias con su historial. Único camino que levanta el bloqueo de borrado de eventos. */
export async function purgeIncidents({ onlySynthetic }: { onlySynthetic: boolean }) {
  const scope = onlySynthetic ? eq(incidents.isSynthetic, true) : undefined;
  const ids = (await db.select({ id: incidents.id }).from(incidents).where(scope)).map((r) => r.id);
  if (!ids.length) return 0;

  if (onlySynthetic) {
    const [linked] = await db
      .select({ code: incidents.code })
      .from(incidents)
      .where(and(eq(incidents.isSynthetic, false), inArray(incidents.duplicateOf, ids)))
      .limit(1);
    if (linked) {
      throw new Error(`${linked.code} está marcada como duplicado de un dato de ejemplo: usa demo:reset.`);
    }
  }
  const photos = await db
    .select({ key: incidentPhotos.storageKey })
    .from(incidentPhotos)
    .where(
      and(
        inArray(incidentPhotos.incidentId, ids),
        notInArray(incidentPhotos.storageKey, db.select({ key: referencePhotos.storageKey }).from(referencePhotos)),
      ),
    );

  await db.transaction(async (tx) => {
    await tx.execute(sql`set local ecotrack.allow_purge = 'on'`);
    await tx.update(incidents).set({ duplicateOf: null }).where(inArray(incidents.id, ids));
    await tx.delete(incidentEvents).where(inArray(incidentEvents.incidentId, ids));
    await tx.delete(incidents).where(inArray(incidents.id, ids));
    const [left] = await tx.select({ id: incidents.id }).from(incidents).limit(1);
    if (!left) await tx.execute(sql`alter sequence incident_code_seq restart`);
  });

  if (storageConfigured()) await Promise.all(photos.map((p) => deleteObject(p.key)));
  return ids.length;
}
