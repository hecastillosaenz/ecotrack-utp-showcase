import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { bankProblems, parseManifest } from "../lib/domain/manifest";

const { rows, errors } = parseManifest(await readFile("smoke/manifest.csv", "utf8"));
const missing = rows.filter((r) => !existsSync(`smoke/${r.file}`)).map((r) => `No existe smoke/${r.file}`);
const problems = [...errors, ...bankProblems(rows), ...missing];
console.log(problems.length ? problems.join("\n") : `Banco válido: ${rows.length} imágenes.`);
if (problems.length) process.exitCode = 1;
