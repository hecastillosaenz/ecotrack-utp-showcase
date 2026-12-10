import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { db } from "..";
import { incidentEvents, incidentPhotos, incidents, maintenanceTasks, users } from "../schema";
import { ACCOUNTS, SAMPLE_DATA_OWNER } from "../../lib/accounts";
import { newPhotoKey, sampleKey } from "../../lib/domain/photo";
import { stripJpegMetadata } from "../../lib/domain/exif";
import { ancestry, findPlace, type LocationNode } from "../../lib/domain/locations";
import { parsePhotoMetadata, type PhotoRow } from "../../lib/domain/photo-metadata";
import { computePriority } from "../../lib/domain/priority";
import { loadLocations } from "../../lib/queries/locations";
import { loadPriorityRules } from "../../lib/queries/priority-rules";
import { putObject, storageConfigured } from "../../lib/storage";
import { DEMO_INCIDENTS, REAL_PHOTO_INCIDENTS, type DemoIncident } from "./demo-incidents";
import { buildHistory } from "./history";
import { purgeIncidents } from "./purge";

/** Reportes de ejemplo (con foto real) que pertenecen a las cuentas de estudiante, para probar su vista. */
const STUDENT_REPORTS: Record<string, string[]> = {
  "estudiante.uno@utp.ac.pa": ["UTP-03", "UTP-02"],
  "estudiante.dos@utp.ac.pa": ["UTP-04", "UTP-10", "UTP-01"],
};

async function accountByEmail(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user) throw new Error("Faltan las cuentas iniciales: ejecuta npm run seed:users.");
  return user;
}

function pickLocation(nodes: LocationNode[], item: DemoIncident, photo?: PhotoRow): LocationNode {
  const named = photo && findPlace(nodes, photo.building, photo.floor, photo.space);
  if (named) return named;
  const buildings = nodes.filter((n) => n.level === "building");
  const building = buildings[item.building % buildings.length];
  const inside = nodes.filter((n) => ancestry(nodes, n.id)[0].id === building.id);
  return inside.find((n) => n.type === item.spaceType) ?? inside.find((n) => n.level === "space") ?? building;
}

async function addPhoto(incidentId: string, kind: "report" | "closure", image: Uint8Array, at: Date, sample: boolean) {
  const storageKey = sample ? sampleKey(incidentId, kind) : newPhotoKey(incidentId);
  if (storageConfigured()) await putObject(storageKey, image, "image/jpeg");
  await db.insert(incidentPhotos).values({ incidentId, storageKey, kind, createdAt: at });
}

/** La foto real de smoke/ (sin EXIF); si falta en esta máquina, el marcador de posición. */
async function reportImage(name: string | undefined, placeholder: Uint8Array): Promise<Uint8Array> {
  const file = name && `smoke/${name}`;
  if (!file || !existsSync(file)) return placeholder;
  return stripJpegMetadata(await readFile(file)) ?? placeholder;
}

export async function seedDemo() {
  const nodes = await loadLocations();
  if (!nodes.length) throw new Error("Falta el catálogo: ejecuta npm run seed:locations.");
  const staffEmail = ACCOUNTS.find((a) => a.role === "maintenance")!.email;
  const [student, staff] = [await accountByEmail(SAMPLE_DATA_OWNER.email), await accountByEmail(staffEmail)];
  const reporters = new Map<string, typeof student>();
  for (const [email, photoIds] of Object.entries(STUDENT_REPORTS)) {
    const owner = await accountByEmail(email);
    for (const photoId of photoIds) reporters.set(photoId, owner);
  }
  const rules = await loadPriorityRules();
  const placeholder = await readFile("db/seed/placeholder.jpg");
  const photos = new Map(
    parsePhotoMetadata(await readFile("data/photos-utp.csv", "utf8")).rows.map((row) => [row.imageId, row]),
  );
  await purgeIncidents({ onlySynthetic: true });

  const now = new Date();
  const ordered = [...DEMO_INCIDENTS, ...REAL_PHOTO_INCIDENTS].map((item) => ({ item, ...buildHistory(item, now) })).toSorted(
    (a, b) => a.created.getTime() - b.created.getTime(),
  );
  const originals = new Map<string, string>();

  for (const { item, created, steps } of ordered) {
    const photo = item.photoId ? photos.get(item.photoId) : undefined;
    const reporter = (item.photoId && reporters.get(item.photoId)) || student;
    const location = pickLocation(nodes, item, photo);
    const suggestion = computePriority(
      { category: item.category, locationType: location.type, hasRisk: !!item.hasRisk, ageHours: 0 },
      rules,
    );
    const place = `${location.id}/${item.category}`;
    const last = steps.at(-1);
    const [{ id }] = await db
      .insert(incidents)
      .values({
        clientRequestId: crypto.randomUUID(),
        reporterId: reporter.id,
        category: item.category,
        description: item.description,
        locationId: location.id,
        status: item.status,
        hasRisk: !!item.hasRisk,
        suggestedPriority: suggestion.priority,
        suggestedPriorityReason: suggestion.reason,
        confirmedPriority: steps.length ? suggestion.priority : null,
        duplicateOf: item.status === "duplicate" ? originals.get(place) : null,
        isSynthetic: true,
        createdAt: created,
        updatedAt: last?.at ?? created,
        resolvedAt: item.status === "resolved" ? last?.at : null,
      })
      .returning({ id: incidents.id });
    originals.set(place, id);

    const base = { incidentId: id, actorId: staff.id };
    await db.insert(incidentEvents).values([
      { incidentId: id, actorId: reporter.id, type: "created", toStatus: "received", createdAt: created },
      { incidentId: id, actorId: reporter.id, type: "priority_suggested", payload: suggestion, createdAt: created },
      ...steps.map((step) => ({
        ...base,
        type: step.to === "reopened" ? "reopened" : "status_changed",
        fromStatus: step.from,
        toStatus: step.to,
        note: {
          resolved: "Trabajo terminado y área revisada.",
          reopened: "El problema persiste.",
          cancelled: "No requiere intervención.",
          duplicate: "Ya estaba reportado.",
        }[step.to as string],
        payload: step.to === "assigned" ? { assignee: staff.fullName } : null,
        createdAt: step.at,
      })),
    ]);

    const image = await reportImage(item.photoFile ?? photo?.file, placeholder);
    await addPhoto(id, "report", image, created, image === placeholder);
    const closure = steps.find((s) => s.to === "resolved");
    if (closure) await addPhoto(id, "closure", placeholder, closure.at, true);
    const assigned = steps.find((s) => s.to === "assigned");
    if (assigned) {
      await db.insert(maintenanceTasks).values({
        incidentId: id,
        assigneeId: staff.id,
        assigneeLabel: staff.fullName,
        startedAt: steps.find((s) => s.to === "in_progress")?.at,
        resolvedAt: closure?.at,
        closureNote: closure ? "Trabajo terminado y área revisada." : null,
      });
    }
  }
  if (!storageConfigured()) console.warn("Sin bucket configurado: las fotos de ejemplo no se subieron.");
  console.log(`Incidencias de ejemplo cargadas: ${ordered.length}.`);
}
