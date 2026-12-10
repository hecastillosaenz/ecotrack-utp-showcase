import { describe, expect, it } from "vitest";
import { STATUSES } from "./status-labels";
import { canTransition } from "./transitions";

const ALLOWED = [
  "received>validated",
  "received>duplicate",
  "received>cancelled",
  "validated>assigned",
  "validated>cancelled",
  "assigned>in_progress",
  "assigned>cancelled",
  "in_progress>resolved",
  "resolved>reopened",
  "reopened>in_progress",
];

describe("canTransition", () => {
  for (const from of STATUSES) {
    for (const to of STATUSES) {
      it(`${from} → ${to}`, () => {
        expect(canTransition(from, to)).toBe(ALLOWED.includes(`${from}>${to}`));
      });
    }
  }
});
