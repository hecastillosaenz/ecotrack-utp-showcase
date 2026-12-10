import { eq } from "drizzle-orm";
import { db } from "@/db";
import { appConfig } from "@/db/schema";

export async function getConfig<T>(key: string, fallback: T): Promise<T> {
  const [row] = await db.select().from(appConfig).where(eq(appConfig.key, key));
  return row ? (row.value as T) : fallback;
}
