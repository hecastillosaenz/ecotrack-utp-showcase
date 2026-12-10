import {
  CircleCheck,
  CircleSlash,
  Clock,
  Copy,
  Eye,
  Inbox,
  RotateCcw,
  UserCheck,
  Wrench,
} from "lucide-react";
import { STAFF_STATUS_LABEL, STATUS_LABEL, type Status } from "@/lib/domain/status-labels";
import { cn } from "@/lib/utils";

const STYLE: Record<Status, [string, typeof Clock]> = {
  received: ["bg-st-received-bg text-st-received-fg", Inbox],
  validated: ["bg-st-validated-bg text-st-validated-fg", Eye],
  assigned: ["bg-st-assigned-bg text-st-assigned-fg", UserCheck],
  in_progress: ["bg-st-progress-bg text-st-progress-fg", Wrench],
  resolved: ["bg-st-resolved-bg text-st-resolved-fg", CircleCheck],
  reopened: ["bg-st-reopened-bg text-st-reopened-fg", RotateCcw],
  duplicate: ["bg-st-closed-bg text-st-closed-fg", Copy],
  cancelled: ["bg-st-closed-bg text-st-closed-fg", CircleSlash],
};

export function StatusBadge({ status, staff = false }: { status: Status; staff?: boolean }) {
  const [style, Icon] = STYLE[status];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", style)}>
      <Icon aria-hidden size={14} />
      {(staff ? STAFF_STATUS_LABEL : STATUS_LABEL)[status]}
    </span>
  );
}
