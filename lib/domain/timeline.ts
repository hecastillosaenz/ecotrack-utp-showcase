import type { Priority } from "./priority";
import { STAFF_STATUS_LABEL, STATUS_LABEL, type Status } from "./status-labels";

type EventShape = {
  type: string;
  fromStatus: Status | null;
  toStatus: Status | null;
  payload: Record<string, unknown> | null;
};

export function eventTitle(event: EventShape, staff: boolean): string {
  const labels = staff ? STAFF_STATUS_LABEL : STATUS_LABEL;
  const priority = event.payload?.priority as Priority | undefined;
  if (event.type === "priority_suggested") return `Prioridad sugerida: ${priority}`;
  if (event.type === "priority_confirmed") return `Prioridad confirmada: ${priority}`;
  if (!event.toStatus) return event.type;
  const to = labels[event.toStatus];
  const title = staff && event.fromStatus ? `${labels[event.fromStatus]} → ${to}` : to;
  const assignee = event.payload?.assignee as string | undefined;
  return staff && assignee ? `${title} (${assignee})` : title;
}

/** La comunidad no ve la prioridad. */
export const visibleToStudent = (event: { type: string }) => !event.type.startsWith("priority_");
