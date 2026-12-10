import { readFile } from "node:fs/promises";
import { and, eq, isNull } from "drizzle-orm";
import { client, db } from "../db";
import { campusLocations } from "../db/schema";
import { parseCatalog } from "../lib/domain/catalog-csv";

const file = process.argv[2] ?? "data/campus_locations.utp.csv";
const { rows, errors } = parseCatalog(await readFile(file, "utf8"));
errors.forEach((error) => console.error(error));

let created = 0;
const seen = new Map<string, string>();

async function upsert(
  parentId: string | null,
  values: Omit<typeof campusLocations.$inferInsert, "parentId">,
): Promise<string> {
  const key = `${parentId}/${values.name}`;
  const known = seen.get(key);
  if (known) return known;
  const [existing] = await db
    .select({ id: campusLocations.id })
    .from(campusLocations)
    .where(
      and(
        parentId ? eq(campusLocations.parentId, parentId) : isNull(campusLocations.parentId),
        eq(campusLocations.name, values.name),
      ),
    );
  let id = existing?.id;
  if (id && values.lat != null && values.lng != null) {
    // Las coordenadas del CSV mandan: así se corrigen sin recrear el catálogo.
    await db.update(campusLocations).set({ lat: values.lat, lng: values.lng }).where(eq(campusLocations.id, id));
  }
  if (!id) {
    [{ id }] = await db
      .insert(campusLocations)
      .values({ ...values, parentId })
      .returning({ id: campusLocations.id });
    created++;
  }
  seen.set(key, id);
  return id;
}

for (const [order, row] of rows.entries()) {
  const building = await upsert(null, {
    level: "building",
    name: row.building,
    lat: row.lat === null ? null : Number(row.lat),
    lng: row.lng === null ? null : Number(row.lng),
    sortOrder: order,
  });
  if (!row.floor) continue;
  const floor = await upsert(building, { level: "floor", name: row.floor, sortOrder: order });
  if (!row.space) continue;
  await upsert(floor, { level: "space", name: row.space, type: row.type, sortOrder: order });
}

console.log(`Nodos creados: ${created}. Ya existían: ${seen.size - created}.`);
if (errors.length) process.exitCode = 1;
await client.end();
