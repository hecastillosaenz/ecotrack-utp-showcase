import type { Category } from "@/lib/domain/categories";
import type { Priority } from "@/lib/domain/priority";
import type { Status } from "@/lib/domain/status-labels";

export type CaseView = {
  code: string;
  category: Category;
  status: Status;
  priority: Priority;
  createdAt: Date;
  due: string;
  overdue: boolean;
  floor: string | null;
  space: string | null;
  /** null: caso de ejemplo sin foto real, o sin almacenamiento. */
  photoUrl: string | null;
};

export type BuildingView = {
  id: string;
  name: string;
  lat: number | null;
  lng: number | null;
  items: CaseView[];
  total: number;
  top: Priority | null;
};

export const strip = (priority: Priority | null) =>
  priority ? `var(--color-${priority.toLowerCase()}-strip)` : "var(--color-text-muted)";

export const openText = (items: CaseView[]) => {
  const late = items.filter((i) => i.overdue).length;
  return `${items.length} ${items.length === 1 ? "abierta" : "abiertas"} · ${late} fuera de plazo`;
};

export function mapHref(params: { edificio?: string; categoria?: Category; caso?: string }) {
  const query = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => !!e[1])).toString();
  return query ? `/autoridad/mapa?${query}` : "/autoridad/mapa";
}
