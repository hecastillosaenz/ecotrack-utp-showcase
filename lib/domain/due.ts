export function dueLabel(createdAt: Date, slaHours: number, overdue: boolean, now = new Date()): string {
  if (overdue) return "Fuera de plazo";
  const hours = (createdAt.getTime() + slaHours * 3_600_000 - now.getTime()) / 3_600_000;
  if (hours <= 0) return "Plazo cumplido";
  return hours < 48 ? `Vence en ${Math.ceil(hours)} h` : `Vence en ${Math.floor(hours / 24)} d`;
}

export type SlaTone = "ok" | "warn" | "late";

/** Cuánto del plazo ya pasó (0 a 1) y el tono de la barra: verde, ámbar desde el 75 %, rojo si venció. */
export function slaProgress(createdAt: Date, slaHours: number, overdue: boolean, now = new Date()) {
  if (overdue) return { fraction: 1, tone: "late" as SlaTone };
  const elapsed = (now.getTime() - createdAt.getTime()) / 3_600_000;
  const fraction = Math.min(1, Math.max(0, elapsed / slaHours));
  return { fraction, tone: (fraction >= 1 ? "late" : fraction >= 0.75 ? "warn" : "ok") as SlaTone };
}

/** Las que vencen primero entre las que aún están en plazo. */
export function upcomingDue<T extends { createdAt: Date; slaHours: number; overdue: boolean }>(
  items: T[],
  limit: number,
  now = new Date(),
): T[] {
  const dueAt = (item: T) => item.createdAt.getTime() + item.slaHours * 3_600_000;
  return items
    .filter((item) => !item.overdue && dueAt(item) > now.getTime())
    .sort((a, b) => dueAt(a) - dueAt(b))
    .slice(0, limit);
}
