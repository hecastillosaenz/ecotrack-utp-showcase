import Link from "next/link";
import { CATEGORIES, CATEGORY_LABEL } from "@/lib/domain/categories";
import { hrefWith, type InboxParams } from "@/lib/domain/inbox-filters";
import { PRIORITIES } from "@/lib/domain/priority";
import { STAFF_STATUS_LABEL, STATUSES } from "@/lib/domain/status-labels";
import { cn } from "@/lib/utils";

export function Filters({
  params,
  buildings,
}: {
  params: InboxParams;
  buildings: { id: string; name: string }[];
}) {
  const groups = [
    { key: "status", label: "Estado", options: STATUSES.map((s) => [s, STAFF_STATUS_LABEL[s]]) },
    { key: "priority", label: "Prioridad", options: PRIORITIES.map((p) => [p, p]) },
    { key: "category", label: "Categoría", options: CATEGORIES.map((c) => [c, CATEGORY_LABEL[c]]) },
    { key: "building", label: "Edificio", options: buildings.map((b) => [b.id, b.name]) },
  ] as const;
  const active = groups.some((g) => params[g.key]);

  return (
    <section aria-label="Filtros" className="flex flex-col gap-2 rounded-card border border-border bg-surface p-4">
      {groups.map((group) => (
        <fieldset key={group.key} className="flex items-start gap-3">
          <legend className="sr-only">{group.label}</legend>
          <span aria-hidden className="w-20 shrink-0 pt-3 text-xs font-semibold text-text-muted">
            {group.label}
          </span>
          <div className="flex flex-wrap gap-2">
            {group.options.map(([value, label]) => {
              const selected = params[group.key] === value;
              return (
                <Link
                  key={value}
                  aria-current={selected ? "true" : undefined}
                  href={hrefWith("/mantenimiento", { ...params, [group.key]: selected ? undefined : value })}
                  className={cn(
                    "flex min-h-11 items-center rounded-full border-2 px-3 text-[13px] font-semibold",
                    selected ? "border-primary bg-primary-soft" : "border-border",
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </fieldset>
      ))}
      {active && (
        <Link
          href={hrefWith("/mantenimiento", { tab: params.tab, vista: params.vista, q: params.q, filtros: "1" })}
          className="flex min-h-11 items-center self-start text-sm font-semibold text-primary underline"
        >
          Limpiar filtros
        </Link>
      )}
    </section>
  );
}
