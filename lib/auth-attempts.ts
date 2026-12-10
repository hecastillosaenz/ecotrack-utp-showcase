import { and, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db";
import { authAttempts } from "@/db/schema";
import { lockMinutes, WINDOW_MS } from "./domain/rate-limit";

export const loginKey = (email: string) => `login:${email.trim().toLowerCase().slice(0, 200)}`;
export const passwordKey = (userId: string) => `password:${userId}`;

async function recent(key: string, now: Date) {
  const rows = await db
    .select({ at: authAttempts.createdAt })
    .from(authAttempts)
    .where(and(eq(authAttempts.key, key), gt(authAttempts.createdAt, new Date(now.getTime() - WINDOW_MS))));
  return rows.map((row) => row.at);
}

/** Minutos de bloqueo si el próximo intento se rechazaría; no registra nada. */
export async function peekLock(key: string) {
  const now = new Date();
  return lockMinutes([...(await recent(key, now)), now], now);
}

/**
 * Registra el intento antes de comprobar la contraseña, para que una ráfaga en paralelo también cuente.
 * Devuelve los minutos de bloqueo (0 = puede intentar); un intento rechazado no se guarda.
 */
export async function takeAttempt(key: string) {
  const now = new Date();
  const [row] = await db.insert(authAttempts).values({ key, createdAt: now }).returning({ id: authAttempts.id });
  const minutes = lockMinutes(await recent(key, now), now);
  if (minutes) await db.delete(authAttempts).where(eq(authAttempts.id, row.id));
  // Limpieza barata: nada de más de un día sirve para la ventana.
  await db.delete(authAttempts).where(lt(authAttempts.createdAt, new Date(now.getTime() - 24 * 60 * 60 * 1000)));
  return minutes;
}

/** Un acierto devuelve el conteo a cero. */
export async function clearAttempts(key: string) {
  await db.delete(authAttempts).where(eq(authAttempts.key, key));
}
