import { CATEGORY_LABEL, type Category } from "./categories";

export const PRIORITIES = ["P1", "P2", "P3", "P4"] as const;
export type Priority = (typeof PRIORITIES)[number];
export type Level = "alto" | "medio" | "bajo";
export type Urgency = "alta" | "media" | "baja";

export const PRIORITY_LABEL: Record<Priority, string> = {
  P1: "Crítica",
  P2: "Alta",
  P3: "Media",
  P4: "Baja",
};

export const SLA_HOURS: Record<Priority, number> = { P1: 24, P2: 72, P3: 168, P4: 336 };

const MATRIX: Record<Level, Record<Urgency, Priority>> = {
  alto: { alta: "P1", media: "P2", baja: "P3" },
  medio: { alta: "P2", media: "P3", baja: "P4" },
  bajo: { alta: "P3", media: "P4", baja: "P4" },
};

export function matrixPriority(impact: Level, urgency: Urgency): Priority {
  return MATRIX[impact][urgency];
}

export type PriorityRules = {
  categoryImpact: Record<Category, Level>;
  /** Tipo de espacio → impacto. Un tipo sin regla no aporta. */
  spaceImpact: Record<string, Level>;
  highUrgencyAgeHours: number;
  defaultUrgency: Urgency;
};

/** Supuestos de diseño; la tabla priority_rules los puede sobrescribir. */
export const DEFAULT_RULES: PriorityRules = {
  categoryImpact: { C1: "alto", C2: "medio", C3: "alto", C4: "medio", C5: "alto", C6: "bajo", C7: "medio" },
  spaceImpact: { aula: "alto", baño: "alto", pasillo: "medio" },
  highUrgencyAgeHours: 72,
  defaultUrgency: "media",
};

const RANK: Record<Level, number> = { bajo: 0, medio: 1, alto: 2 };

export type PriorityInput = {
  category: Category;
  locationType: string | null;
  hasRisk: boolean;
  ageHours: number;
};

export function computePriority(
  { category, locationType, hasRisk, ageHours }: PriorityInput,
  rules: PriorityRules = DEFAULT_RULES,
): { priority: Priority; reason: string } {
  if (hasRisk) return { priority: "P1", reason: "Hay riesgo para las personas." };

  const byCategory = rules.categoryImpact[category];
  const bySpace = locationType ? rules.spaceImpact[locationType] : undefined;
  const spaceWins = bySpace !== undefined && RANK[bySpace] > RANK[byCategory];
  const impact = spaceWins ? bySpace : byCategory;
  const old = ageHours >= rules.highUrgencyAgeHours;
  const urgency = old ? "alta" : rules.defaultUrgency;

  const impactSource = spaceWins
    ? `tipo de espacio: ${locationType}`
    : `categoría: ${CATEGORY_LABEL[category]}`;
  const urgencySource = old ? "antigüedad" : "sin riesgo declarado";
  return {
    priority: matrixPriority(impact, urgency),
    reason: `Impacto ${impact} (${impactSource}) · Urgencia ${urgency} (${urgencySource}).`,
  };
}

/** Aplica las filas de priority_rules ("category:C1", "space:aula", …) sobre los valores por defecto. */
export function rulesFromRows(rows: { kind: string; key: string; value: string }[]): PriorityRules {
  const rules: PriorityRules = structuredClone(DEFAULT_RULES);
  for (const { kind, key, value } of rows) {
    const [scope, name] = key.split(":");
    if (kind === "impact" && scope === "category") rules.categoryImpact[name as Category] = value as Level;
    if (kind === "impact" && scope === "space") rules.spaceImpact[name] = value as Level;
    if (kind === "urgency" && key === "default") rules.defaultUrgency = value as Urgency;
    if (kind === "urgency" && key === "high_age_hours") rules.highUrgencyAgeHours = Number(value);
  }
  return rules;
}
