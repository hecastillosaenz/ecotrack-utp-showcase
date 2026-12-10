import type { Status } from "../../lib/domain/status-labels";
import type { DemoIncident } from "./demo-incidents";

const PATHS: Record<Status, Status[]> = {
  received: [],
  validated: ["validated"],
  assigned: ["validated", "assigned"],
  in_progress: ["validated", "assigned", "in_progress"],
  resolved: ["validated", "assigned", "in_progress", "resolved"],
  reopened: ["validated", "assigned", "in_progress", "resolved", "reopened"],
  duplicate: ["duplicate"],
  cancelled: ["validated", "cancelled"],
};

const HOUR = 3_600_000;

/** Eventos de estado con fechas crecientes que respetan la máquina de estados (HU-92). */
export function buildHistory(incident: DemoIncident, now: Date) {
  const created = new Date(now.getTime() - incident.daysAgo * 24 * HOUR - 2 * HOUR);
  const { assignAfterHours: assign, resolveAfterHours: resolve } = incident;
  const hoursAfter: Partial<Record<Status, number>> = {
    validated: assign ? assign / 2 : 3,
    assigned: assign,
    in_progress: assign + (resolve ? (resolve - assign) * 0.4 : 4),
    resolved: resolve,
    reopened: resolve + 24,
    duplicate: 2,
    cancelled: assign || 20,
  };
  let from: Status = "received";
  const steps = PATHS[incident.status].map((to) => {
    const step = { from, to, at: new Date(created.getTime() + hoursAfter[to]! * HOUR) };
    from = to;
    return step;
  });
  return { created, steps };
}
