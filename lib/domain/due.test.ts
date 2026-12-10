import { describe, expect, it } from "vitest";
import { dueLabel, slaProgress, upcomingDue } from "./due";

const now = new Date("2026-12-02T12:00:00Z");

describe("vencimiento", () => {
  it("cuenta horas o días restantes", () => {
    expect(dueLabel(now, 24, false, now)).toBe("Vence en 24 h");
    expect(dueLabel(now, 168, false, now)).toBe("Vence en 7 d");
  });
  it("marca lo atrasado", () => {
    expect(dueLabel(now, 24, true, now)).toBe("Fuera de plazo");
  });
});

describe("avance del plazo", () => {
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000);
  it("va de verde a ámbar a rojo", () => {
    expect(slaProgress(hoursAgo(6), 24, false, now)).toEqual({ fraction: 0.25, tone: "ok" });
    expect(slaProgress(hoursAgo(18), 24, false, now)).toEqual({ fraction: 0.75, tone: "warn" });
    expect(slaProgress(hoursAgo(30), 24, false, now)).toEqual({ fraction: 1, tone: "late" });
  });
  it("lo vencido siempre es rojo y lo nuevo parte de cero", () => {
    expect(slaProgress(hoursAgo(1), 24, true, now)).toEqual({ fraction: 1, tone: "late" });
    expect(slaProgress(now, 24, false, now)).toEqual({ fraction: 0, tone: "ok" });
  });
});

describe("próximos vencimientos", () => {
  const item = (id: string, hoursAgo: number, slaHours: number, overdue = false) => ({
    id,
    createdAt: new Date(now.getTime() - hoursAgo * 3_600_000),
    slaHours,
    overdue,
  });
  it("ordena por quien vence antes y deja fuera lo vencido", () => {
    const list = [item("a", 1, 72), item("b", 20, 24), item("c", 5, 8), item("d", 50, 24, true)];
    expect(upcomingDue(list, 5, now).map((i) => i.id)).toEqual(["c", "b", "a"]);
  });
  it("respeta el límite", () => {
    expect(upcomingDue([item("a", 1, 72), item("b", 2, 72), item("c", 3, 72)], 2, now)).toHaveLength(2);
  });
});

