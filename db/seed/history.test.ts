import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "../../lib/domain/categories";
import { STATUSES } from "../../lib/domain/status-labels";
import { parsePhotoMetadata } from "../../lib/domain/photo-metadata";
import { canTransition } from "../../lib/domain/transitions";
import { DEMO_INCIDENTS, REAL_PHOTO_INCIDENTS } from "./demo-incidents";
import { buildHistory } from "./history";

const now = new Date("2026-12-02T12:00:00Z");

describe("datos de ejemplo", () => {
  it("son 30 más 14 con foto real, con las 7 categorías, 4+ edificios y los 8 estados", () => {
    expect(DEMO_INCIDENTS.length).toBe(30);
    expect(REAL_PHOTO_INCIDENTS.length).toBe(14);
    expect(new Set(DEMO_INCIDENTS.map((i) => i.category)).size).toBe(CATEGORIES.length);
    expect(new Set(DEMO_INCIDENTS.map((i) => i.building)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(DEMO_INCIDENTS.map((i) => i.status)).size).toBe(STATUSES.length);
    expect(DEMO_INCIDENTS.every((i) => i.daysAgo <= 28)).toBe(true);
  });
  it("cada historia usa transiciones permitidas y fechas crecientes en el pasado", () => {
    for (const incident of [...DEMO_INCIDENTS, ...REAL_PHOTO_INCIDENTS]) {
      const { created, steps } = buildHistory(incident, now);
      let last = created;
      for (const step of steps) {
        expect(canTransition(step.from, step.to), `${incident.description}: ${step.from}→${step.to}`).toBe(true);
        expect(step.at.getTime(), incident.description).toBeGreaterThan(last.getTime());
        expect(step.at.getTime(), incident.description).toBeLessThanOrEqual(now.getTime());
        last = step.at;
      }
      expect(steps.at(-1)?.to ?? "received").toBe(incident.status);
    }
  });
  it("cada incidencia con foto real coincide con la categoría de su foto", () => {
    const photos = new Map(
      parsePhotoMetadata(readFileSync("data/photos-utp.csv", "utf8")).rows.map((r) => [r.imageId, r.label]),
    );
    for (const incident of REAL_PHOTO_INCIDENTS) {
      expect(photos.get(incident.photoId!), incident.description).toBe(incident.category);
    }
    expect(new Set(REAL_PHOTO_INCIDENTS.map((i) => i.photoId)).size).toBe(14);
  });
});
