import { PRIORITY_LABEL, type Priority } from "@/lib/domain/priority";
import { cn } from "@/lib/utils";

const STYLE: Record<Priority, string> = {
  P1: "bg-p1-bg text-p1-fg",
  P2: "bg-p2-bg text-p2-fg",
  P3: "bg-p3-bg text-p3-fg",
  P4: "bg-p4-bg text-p4-fg",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", STYLE[priority])}>
      {priority} · {PRIORITY_LABEL[priority]}
    </span>
  );
}
