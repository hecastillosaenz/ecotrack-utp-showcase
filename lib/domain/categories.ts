// "Otro" (C6) va al final: el orden de este arreglo es el de los chips, filtros y gráficos.
export const CATEGORIES = ["C1", "C2", "C3", "C4", "C5", "C7", "C6"] as const;
export type Category = (typeof CATEGORIES)[number];

// Nombres propuestos: la especificación los remite a un documento no incluido (docs/pendientes.md).
export const CATEGORY_LABEL: Record<Category, string> = {
  C1: "Fuga de agua",
  C2: "Residuos",
  C3: "Humedad o filtración",
  C4: "Áreas verdes",
  C5: "Sanitarios",
  C7: "Daño en infraestructura",
  C6: "Otro",
};

export const CATEGORY_ODS: Record<Category, number[]> = {
  C1: [6],
  C2: [12],
  C3: [11],
  C4: [15],
  C5: [6, 11],
  C7: [11],
  C6: [],
};

export const ODS_NUMBERS = [6, 11, 12, 15] as const;

export function categoriesForOds(ods: number): Category[] {
  return CATEGORIES.filter((c) => CATEGORY_ODS[c].includes(ods));
}
