import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { parseArgs } from "node:util";
import { classifyPhoto } from "../lib/ai/classify";
import { callCost } from "../lib/domain/ai-budget";
import { bankProblems, parseManifest } from "../lib/domain/manifest";

// Precios y estimación: usa los reales de la cuenta (docs/pendientes.md).
const { values } = parseArgs({
  options: {
    estimate: { type: "string", default: "0.01" },
    "price-input": { type: "string", default: "1" },
    "price-output": { type: "string", default: "6" },
  },
});
const price = { input: Number(values["price-input"]), output: Number(values["price-output"]) };
const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

const { rows, errors } = parseManifest(await readFile("smoke/manifest.csv", "utf8"));
const problems = [...errors, ...bankProblems(rows)];
if (problems.length || !process.env.OPENAI_API_KEY) {
  console.error([...problems, process.env.OPENAI_API_KEY ? "" : "Falta OPENAI_API_KEY."].join("\n").trim());
  process.exit(1);
}

let total = 0;
for (const row of rows) {
  const data = await readFile(`smoke/${row.file}`);
  const url = `data:${MIME[extname(row.file).toLowerCase()]};base64,${data.toString("base64")}`;
  const call = await classifyPhoto(url);
  const cost = callCost(call.inputTokens, call.outputTokens, price);
  total += cost;
  console.log(
    [
      row.imageId,
      `esperado=${row.label}`,
      `devuelto=${call.result?.category ?? "-"}`,
      `needs_review=${call.result?.needs_review ?? "-"}`,
      `json=${call.result ? "válido" : call.error}`,
      `intentos=${call.attempts}`,
      `${call.latencyMs} ms`,
      `tokens=${call.inputTokens}/${call.outputTokens}`,
      `US$ ${cost.toFixed(5)}`,
    ].join(" | "),
  );
  if (cost > 3 * Number(values.estimate)) {
    console.error("Detenido: el costo por imagen supera 3 veces lo estimado.");
    process.exitCode = 1;
    break;
  }
}
console.log(`Costo total: US$ ${total.toFixed(5)}`);
