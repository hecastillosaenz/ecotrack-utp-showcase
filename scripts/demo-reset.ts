import { client, db } from "../db";
import { seedDemo } from "../db/seed/demo";
import { purgeIncidents } from "../db/seed/purge";
import { aiUsage, productEvents } from "../db/schema";

// Vuelve al estado conocido (HU-96). ai_predictions se conserva: es el registro del gasto.
const started = Date.now();
const removed = await purgeIncidents({ onlySynthetic: false });
await db.delete(aiUsage);
await db.delete(productEvents);
await seedDemo();
console.log(`Borradas: ${removed}. Restablecido en ${((Date.now() - started) / 1000).toFixed(1)} s.`);
await client.end();
