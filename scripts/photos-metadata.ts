import { execFile } from "node:child_process";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { parseCatalog } from "../lib/domain/catalog-csv";
import { exiftoolArgs, locationProblems, parsePhotoMetadata, toManifest } from "../lib/domain/photo-metadata";

// Uso: npm run photos:metadata -- <carpeta con las fotos originales>
// Copia las fotos a smoke/ (las originales no se tocan), les escribe metadatos sintéticos
// y regenera smoke/manifest.csv desde data/photos-utp.csv.
const run = promisify(execFile);
const from = process.argv[2];
if (!from) throw new Error("Indica la carpeta de las fotos originales.");

const { rows, errors } = parsePhotoMetadata(await readFile("data/photos-utp.csv", "utf8"));
const catalog = parseCatalog(await readFile("data/campus_locations.utp.csv", "utf8"));
const problems = [...errors, ...locationProblems(rows, catalog.rows)];
if (problems.length) throw new Error(problems.join("\n"));

for (const row of rows) {
  const target = `smoke/${row.file}`;
  await copyFile(`${from}/${row.originalName}.jpeg`, target);
  await run("exiftool", [...exiftoolArgs(row), target]);
}
await writeFile("smoke/manifest.csv", toManifest(rows));
console.log(`Fotos con metadatos sintéticos: ${rows.length}.`);
