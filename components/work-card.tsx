import { MapPin } from "lucide-react";
import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import { Photo } from "@/components/photo";
import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { CATEGORY_LABEL, type Category } from "@/lib/domain/categories";
import { slaProgress } from "@/lib/domain/due";
import { ageLabel, initials } from "@/lib/domain/format";
import type { Priority } from "@/lib/domain/priority";
import type { Status } from "@/lib/domain/status-labels";
import { cn } from "@/lib/utils";

export type WorkItem = {
  id: string;
  code: string;
  category: Category;
  status: Status;
  priority: Priority;
  place: string;
  createdAt: Date;
  slaHours: number;
  due: string;
  overdue: boolean;
  assignee: string | null;
  photoUrl: string | null;
};

const BAR = { ok: "bg-p4-strip", warn: "bg-p2-strip", late: "bg-p1-strip" };

/** Barra de plazo: el texto dice lo mismo que el color. */
export function SlaBar({ item }: { item: Pick<WorkItem, "createdAt" | "slaHours" | "overdue" | "due"> }) {
  const { fraction, tone } = slaProgress(item.createdAt, item.slaHours, item.overdue);
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-text-muted">Plazo</span>
        <span className={cn("font-semibold", item.overdue && "text-danger")}>{item.due}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden>
        <div className={cn("h-full rounded-full", BAR[tone])} style={{ width: `${Math.round(fraction * 100)}%` }} />
      </div>
    </div>
  );
}

export function Avatar({ name }: { name: string | null }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
        name ? "bg-primary-soft text-primary-dark" : "border border-dashed border-border-strong text-text-muted",
      )}
    >
      {name ? initials(name) : "–"}
    </span>
  );
}

export function WorkCard({ item }: { item: WorkItem }) {
  return (
    <article className="relative flex flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-card transition-colors hover:border-primary">
      <div className="flex items-center justify-between gap-2">
        <PriorityBadge priority={item.priority} />
        <StatusBadge status={item.status} staff />
      </div>
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <Link
            href={`/mantenimiento/${item.id}`}
            className="flex items-center gap-2 font-semibold after:absolute after:inset-0 hover:underline"
          >
            <span className="text-primary">
              <CategoryIcon category={item.category} size={18} />
            </span>
            {CATEGORY_LABEL[item.category]}
          </Link>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-text-muted">
            <MapPin aria-hidden size={15} className="mt-0.5 shrink-0" />
            {item.place}
          </p>
        </div>
        <Photo url={item.photoUrl} alt="" className="size-16 shrink-0 rounded-lg" />
      </div>
      <SlaBar item={item} />
      <div className="flex items-center gap-2 border-t border-border pt-3">
        <Avatar name={item.assignee} />
        <span className="min-w-0 flex-1 truncate text-sm">{item.assignee ?? "Sin asignar"}</span>
        <span className="rounded-full bg-bg px-2.5 py-1 text-xs font-semibold">{item.code}</span>
        <span className="text-xs text-text-muted">{ageLabel(item.createdAt)}</span>
      </div>
    </article>
  );
}
