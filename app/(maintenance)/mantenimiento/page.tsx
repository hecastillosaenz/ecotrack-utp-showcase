import { desc } from "drizzle-orm";
import { LayoutGrid, ListFilter, Table2, X } from "lucide-react";
import Link from "next/link";
import { Notice } from "@/components/banners";
import { CounterTabs } from "@/components/counter-tabs";
import { Photo } from "@/components/photo";
import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { WorkCard, type WorkItem } from "@/components/work-card";
import { db } from "@/db";
import { aiAlerts } from "@/db/schema";
import { requirePage } from "@/lib/auth";
import { CATEGORY_LABEL } from "@/lib/domain/categories";
import { dueLabel, upcomingDue } from "@/lib/domain/due";
import { ageLabel } from "@/lib/domain/format";
import { PAGE_SIZE, hrefWith, inboxParams, type InboxParams } from "@/lib/domain/inbox-filters";
import { inboxCounts, queryInbox } from "@/lib/queries/inbox";
import { loadLocations } from "@/lib/queries/locations";
import { viewUrlOrNull } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { ActionsPanel } from "./actions-panel";
import { Filters } from "./filters";

type Row = Awaited<ReturnType<typeof queryInbox>>[number];

function toItem(row: Row, photoUrl: string | null = null): WorkItem {
  const createdAt = new Date(row.created_at);
  return {
    id: row.id,
    code: row.code,
    category: row.category,
    status: row.status,
    priority: row.priority,
    place: [row.building_name, row.floor_name, row.space_name].filter(Boolean).join(" · "),
    createdAt,
    slaHours: row.sla_hours,
    due: dueLabel(createdAt, row.sla_hours, row.overdue),
    overdue: row.overdue,
    assignee: row.assignee_label,
    photoUrl,
  };
}

const withPhotos = (rows: Row[]) => Promise.all(rows.map(async (row) => toItem(row, await viewUrlOrNull(row.photo_key))));

function Table({ incidents }: { incidents: WorkItem[] }) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-text-muted">
          <tr>
            {["Prioridad", "Foto", "Código", "Categoría", "Lugar", "Estado", "Antigüedad", "Plazo"].map((h) => (
              <th key={h} scope="col" className="px-2 py-3 2xl:px-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {incidents.map((i) => (
            <tr key={i.id} className="relative border-t border-border hover:bg-primary-soft">
              <td className="px-2 py-3 2xl:px-3 whitespace-nowrap">
                <PriorityBadge priority={i.priority} />
              </td>
              <td className="px-2 py-3 2xl:px-3">
                <Photo url={i.photoUrl} alt="" className="size-12 rounded-lg" />
              </td>
              <td className="px-2 py-3 2xl:px-3 whitespace-nowrap">
                {/* El enlace se estira sobre la fila: se abre haciendo clic en cualquier parte. */}
                <Link href={`/mantenimiento/${i.id}`} className="font-semibold text-primary underline after:absolute after:inset-0">
                  {i.code}
                </Link>
              </td>
              <td className="px-2 py-3 2xl:px-3">{CATEGORY_LABEL[i.category]}</td>
              <td className="px-2 py-3 2xl:px-3">{i.place}</td>
              <td className="px-2 py-3 2xl:px-3 whitespace-nowrap">
                <StatusBadge status={i.status} staff />
              </td>
              <td className="px-2 py-3 2xl:px-3 whitespace-nowrap">{ageLabel(i.createdAt)}</td>
              <td className={`px-2 py-3 2xl:px-3 whitespace-nowrap ${i.overdue ? "font-semibold text-danger" : ""}`}>{i.due}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ViewToggle({ params, ver }: { params: InboxParams; ver?: string }) {
  const views = [
    ["tarjetas", "Tarjetas", LayoutGrid],
    ["tabla", "Tabla", Table2],
  ] as const;
  const current = params.vista ?? "tarjetas";
  return (
    <div className="flex rounded-full border border-border bg-surface p-1">
      {views.map(([view, label, Icon]) => (
        <Link
          key={view}
          href={hrefWith("/mantenimiento", { ...params, ver, vista: view })}
          aria-current={current === view ? "true" : undefined}
          className={cn(
            "flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold",
            current === view ? "bg-primary text-white" : "text-text-muted",
          )}
        >
          <Icon aria-hidden size={16} /> {label}
        </Link>
      ))}
    </div>
  );
}

const TAB_COLOR = {
  all: "var(--color-primary)",
  validate: "var(--color-p2-strip)",
  mine: "var(--color-st-assigned-fg)",
  progress: "var(--color-st-validated-fg)",
  overdue: "var(--color-p1-strip)",
};

export default async function InboxPage({ searchParams }: PageProps<"/mantenimiento">) {
  const user = await requirePage("maintenance");
  const { ver = PAGE_SIZE, ...params } = inboxParams.parse(await searchParams);
  // Cambiar de vista o abrir los filtros conserva lo desplegado.
  const shown = ver > PAGE_SIZE ? String(ver) : undefined;
  const [rows, open, counts, nodes, [alert]] = await Promise.all([
    queryInbox({
      ...params,
      status: params.status ?? (params.tab === "atencion" ? "in_progress" : undefined),
      received: params.tab === "validar",
      overdue: params.tab === "vencidas",
      assigneeId: params.tab === "asignadas" ? user.id : undefined,
    }, ver),
    queryInbox({}),
    inboxCounts(user.id),
    loadLocations(),
    db.select().from(aiAlerts).orderBy(desc(aiAlerts.thresholdPct)).limit(1),
  ]);
  const incidents = await withPhotos(rows);
  const total = rows[0]?.total ?? 0;
  const more = incidents.length < total;
  const openItems = open.map((row) => toItem(row));
  const tabs = [
    { tab: undefined, label: "Todas", count: counts.open, color: TAB_COLOR.all },
    { tab: "validar", label: "Por validar", count: counts.to_validate, color: TAB_COLOR.validate },
    { tab: "asignadas", label: "Asignadas a mí", count: counts.mine, color: TAB_COLOR.mine },
    { tab: "atencion", label: "En atención", count: counts.in_progress, color: TAB_COLOR.progress },
    { tab: "vencidas", label: "Fuera de plazo", count: counts.overdue, color: TAB_COLOR.overdue },
  ] as const;
  const activeFilters = [params.status, params.priority, params.category, params.building].filter(Boolean).length;
  const view = params.vista ?? "tarjetas";
  const showFilters = params.filtros === "1" || activeFilters > 0;

  return (
    <div className="mx-auto grid max-w-[1500px] gap-6 xl:grid-cols-[1fr_20rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <h1 className="sr-only">Mi trabajo</h1>
        {alert && (
          <Notice>
            {alert.thresholdPct >= 100
              ? "La IA alcanzó el presupuesto y quedó desactivada."
              : "La IA superó el 80 % de su presupuesto."}
          </Notice>
        )}
        <CounterTabs
          tabs={tabs.map((t) => ({
            href: hrefWith("/mantenimiento", { ...params, tab: t.tab }),
            label: t.label,
            count: t.count,
            color: t.color,
            active: params.tab === t.tab,
          }))}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={hrefWith("/mantenimiento", { ...params, ver: shown, filtros: showFilters && activeFilters === 0 ? undefined : "1" })}
            aria-expanded={showFilters}
            className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold"
          >
            <ListFilter aria-hidden size={16} /> Filtros
            {activeFilters > 0 && <span className="rounded-full bg-primary px-2 text-xs text-white">{activeFilters}</span>}
          </Link>
          {params.q && (
            <Link
              href={hrefWith("/mantenimiento", { ...params, q: undefined })}
              className="flex min-h-9 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-[13px] font-semibold text-primary-dark"
            >
              Búsqueda: {params.q} <X aria-label="Quitar búsqueda" size={14} />
            </Link>
          )}
          <p className="ml-auto text-sm text-text-muted">
            {more && `${incidents.length} de `}
            {total} {total === 1 ? "incidencia" : "incidencias"}
          </p>
          <ViewToggle params={params} ver={shown} />
        </div>
        {showFilters && <Filters params={params} buildings={nodes.filter((n) => n.level === "building")} />}
        {incidents.length === 0 ? (
          <p className="py-10 text-center">{params.q ? `Sin resultados para «${params.q}».` : "Sin incidencias pendientes."}</p>
        ) : view === "tabla" ? (
          <Table incidents={incidents} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {incidents.map((item) => (
              <WorkCard key={item.id} item={item} />
            ))}
          </div>
        )}
        {more && (
          <Link
            href={hrefWith("/mantenimiento", { ...params, ver: String(ver + PAGE_SIZE) })}
            replace
            scroll={false}
            className={buttonVariants({ variant: "secondary", className: "self-center" })}
          >
            Mostrar más
          </Link>
        )}
      </div>
      <ActionsPanel
        toValidate={openItems.filter((i) => i.status === "received").slice(0, 4)}
        validateCount={counts.to_validate}
        upcoming={upcomingDue(openItems, 5)}
      />
    </div>
  );
}
