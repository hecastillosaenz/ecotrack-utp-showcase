import type { Status } from "./status-labels";

export const TRANSITIONS: Record<Status, Status[]> = {
  received: ["validated", "duplicate", "cancelled"],
  validated: ["assigned", "cancelled"],
  assigned: ["in_progress", "cancelled"],
  in_progress: ["resolved"],
  resolved: ["reopened"],
  reopened: ["in_progress"],
  duplicate: [],
  cancelled: [],
};

export function canTransition(from: Status, to: Status): boolean {
  return TRANSITIONS[from].includes(to);
}
