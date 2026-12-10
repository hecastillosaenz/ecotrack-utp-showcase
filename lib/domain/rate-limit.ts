export const MAX_ATTEMPTS = 5;
export const WINDOW_MS = 15 * 60 * 1000;

/**
 * Minutos que faltan para poder intentar de nuevo (0 = puede). `attempts` incluye el intento
 * que se está evaluando: se permiten MAX_ATTEMPTS dentro de la ventana y el siguiente se rechaza.
 */
export function lockMinutes(attempts: Date[], now: Date): number {
  const recent = attempts.map((d) => d.getTime()).filter((t) => now.getTime() - t < WINDOW_MS).sort((a, b) => a - b);
  if (recent.length <= MAX_ATTEMPTS) return 0;
  // Se libera cuando sale de la ventana el intento que deja el conteo en el máximo permitido.
  const releasing = recent[recent.length - MAX_ATTEMPTS - 1];
  return Math.max(1, Math.ceil((releasing + WINDOW_MS - now.getTime()) / 60_000));
}

export const lockMessage = (minutes: number) =>
  `Demasiados intentos. Prueba de nuevo en ${minutes} ${minutes === 1 ? "minuto" : "minutos"}.`;
