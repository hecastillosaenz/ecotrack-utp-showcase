import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

// postgres() no conecta hasta la primera consulta: el build no necesita base.
export const client =
  globalForDb.sql ?? postgres(process.env.DATABASE_URL ?? "postgres://localhost/ecotrack", { max: 5 });
if (process.env.NODE_ENV !== "production") globalForDb.sql = client;

export const db = drizzle(client, { schema });
