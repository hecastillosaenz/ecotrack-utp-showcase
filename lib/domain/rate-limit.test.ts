import { describe, expect, it } from "vitest";
import { lockMessage, lockMinutes, MAX_ATTEMPTS, WINDOW_MS } from "./rate-limit";

const now = new Date("2026-12-09T12:00:00Z");
const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000);
const times = (n: number, minutes = 1) => Array.from({ length: n }, () => ago(minutes));

describe("lockMinutes", () => {
  it("permite hasta MAX_ATTEMPTS intentos en la ventana", () => {
    expect(lockMinutes(times(MAX_ATTEMPTS), now)).toBe(0);
    expect(lockMinutes([], now)).toBe(0);
  });

  it("rechaza el siguiente y dice cuánto falta", () => {
    expect(lockMinutes(times(MAX_ATTEMPTS + 1, 1), now)).toBe(14);
    expect(lockMinutes(times(MAX_ATTEMPTS + 1, 10), now)).toBe(5);
  });

  it("no cuenta los intentos fuera de la ventana", () => {
    expect(lockMinutes(times(MAX_ATTEMPTS + 1, 16), now)).toBe(0);
    expect(lockMinutes([...times(3, 20), ...times(3, 1)], now)).toBe(0);
    expect(new Date(now.getTime() - WINDOW_MS)).toEqual(ago(15));
    expect(lockMinutes(times(MAX_ATTEMPTS + 1, 15), now)).toBe(0);
  });

  it("se libera cuando sale el intento más antiguo que sobra", () => {
    const attempts = [ago(14), ago(9), ago(8), ago(7), ago(6), ago(1)];
    expect(lockMinutes(attempts, now)).toBe(1);
    expect(lockMinutes([ago(14.5), ...attempts], now)).toBe(1);
  });

  it("nunca devuelve 0 mientras esté bloqueado", () => {
    expect(lockMinutes([...times(MAX_ATTEMPTS, 14.9), ago(0)], now)).toBe(1);
  });
});

describe("lockMessage", () => {
  it("usa singular y plural", () => {
    expect(lockMessage(1)).toBe("Demasiados intentos. Prueba de nuevo en 1 minuto.");
    expect(lockMessage(7)).toBe("Demasiados intentos. Prueba de nuevo en 7 minutos.");
  });
});
