import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";

// Lee los tokens reales: si alguien cambia un color y baja de AA, falla (HU-113).
const css = readFileSync("app/globals.css", "utf8");
const tokens = Object.fromEntries(
  [...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]),
);

const PAIRS: [string, string][] = [
  ["text", "bg"],
  ["text", "surface"],
  ["text-muted", "bg"],
  ["text-muted", "surface"],
  ["text-muted", "border"],
  ["surface", "primary"],
  ["surface", "primary-dark"],
  ["primary", "surface"],
  ["primary", "primary-soft"],
  ["primary-dark", "primary-soft"],
  ["sidebar", "accent-lime"],
  ["surface", "sidebar"],
  ["synthetic-fg", "synthetic-bg"],
  ["danger", "surface"],
  ["danger", "bg"],
  ...["p1", "p2", "p3", "p4"].flatMap((p): [string, string][] => [
    [`${p}-fg`, `${p}-bg`],
    ["surface", `${p}-strip`],
  ]),
  ...["received", "validated", "assigned", "progress", "resolved", "reopened", "closed"].map(
    (s): [string, string] => [`st-${s}-fg`, `st-${s}-bg`],
  ),
];

describe("contraste AA de los tokens", () => {
  it.each(PAIRS)("%s sobre %s ≥ 4,5:1", (foreground, background) => {
    expect(contrastRatio(tokens[foreground], tokens[background])).toBeGreaterThanOrEqual(4.5);
  });
});
