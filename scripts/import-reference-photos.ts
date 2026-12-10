import { readFile } from "node:fs/promises";
import { client, db } from "../db";
import { referencePhotos } from "../db/schema";
import { stripJpegMetadata } from "../lib/domain/exif";
import { parseManifest } from "../lib/domain/manifest";
import { putObject } from "../lib/storage";

// Sube el banco al bucket sin EXIF (HU-98 y HU-99). Solo JPEG.
const { rows, errors } = parseManifest(await readFile("smoke/manifest.csv", "utf8"));
errors.forEach((e) => console.error(e));

let imported = 0;
for (const row of rows) {
  const clean = stripJpegMetadata(await readFile(`smoke/${row.file}`));
  if (!clean) {
    console.error(`${row.file}: no es JPEG, no se importa.`);
    process.exitCode = 1;
    continue;
  }
  const storageKey = `reference/${row.imageId}.jpg`;
  await putObject(storageKey, clean, "image/jpeg");
  const values = { label: row.label, kind: row.kind, source: row.source, storageKey };
  await db
    .insert(referencePhotos)
    .values({ imageId: row.imageId, ...values })
    .onConflictDoUpdate({ target: referencePhotos.imageId, set: values });
  imported++;
}
console.log(`Fotos importadas: ${imported}.`);
if (errors.length) process.exitCode = 1;
await client.end();
