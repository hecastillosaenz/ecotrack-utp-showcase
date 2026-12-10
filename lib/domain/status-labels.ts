export const STATUSES = [
  "received",
  "validated",
  "assigned",
  "in_progress",
  "resolved",
  "reopened",
  "duplicate",
  "cancelled",
] as const;
export type Status = (typeof STATUSES)[number];

/** Texto para la comunidad (HU-24). */
export const STATUS_LABEL: Record<Status, string> = {
  received: "Recibido",
  validated: "Validado",
  assigned: "Asignado",
  in_progress: "En atención",
  resolved: "Resuelto",
  reopened: "Reabierto",
  duplicate: "Duplicado",
  cancelled: "Cancelado",
};

/** Término interno para mantenimiento y autoridad (UI-UX §2.3). */
export const STAFF_STATUS_LABEL: Record<Status, string> = {
  received: "Recibida",
  validated: "Validada",
  assigned: "Asignada",
  in_progress: "En atención",
  resolved: "Resuelta",
  reopened: "Reabierta",
  duplicate: "Duplicada",
  cancelled: "Cancelada",
};

export const CLOSED_STATUSES: Status[] = ["resolved", "duplicate", "cancelled"];

export function isOpen(status: Status): boolean {
  return !CLOSED_STATUSES.includes(status);
}

/** Camino normal de un reporte; la línea de progreso del estudiante lo recorre. */
export const PROGRESS_STEPS = ["received", "validated", "assigned", "in_progress", "resolved"] as const;

/** Paso actual (0 a 4). Reabierto vuelve a "En atención"; duplicado y cancelado no tienen camino. */
export function progressStep(status: Status): number | null {
  if (status === "reopened") return PROGRESS_STEPS.indexOf("in_progress");
  const step = PROGRESS_STEPS.findIndex((s) => s === status);
  return step === -1 ? null : step;
}
