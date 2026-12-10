import Link from "next/link";
import { Notice } from "@/components/banners";
import { CategoryIcon } from "@/components/category-icon";
import { PageHeader } from "@/components/page-header";
import { SegmentedTabs } from "@/components/segmented-tabs";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requirePage } from "@/lib/auth";
import { CATEGORY_LABEL } from "@/lib/domain/categories";
import { formatDateTime } from "@/lib/domain/format";
import { ancestry } from "@/lib/domain/locations";
import { isOpen, PROGRESS_STEPS, progressStep } from "@/lib/domain/status-labels";
import { listMyReports } from "@/lib/queries/incidents";
import { loadLocations } from "@/lib/queries/locations";

const VIEWS = [
  ["todos", "Todos"],
  ["abiertos", "Abiertos"],
  ["cerrados", "Cerrados"],
] as const;

export default async function MyReportsPage({ searchParams }: PageProps<"/mis-reportes">) {
  const user = await requirePage("student");
  const { ver, existente } = await searchParams;
  const view = VIEWS.find(([v]) => v === ver)?.[0] ?? "todos";
  const [all, nodes] = await Promise.all([listMyReports(user.id), loadLocations()]);
  const counts = { todos: all.length, abiertos: all.filter((r) => isOpen(r.status)).length, cerrados: 0 };
  counts.cerrados = counts.todos - counts.abiertos;
  const reports = view === "todos" ? all : all.filter((r) => isOpen(r.status) === (view === "abiertos"));

  return (
    <main>
      <PageHeader title="Mis reportes">
        <div className="mt-3">
          <SegmentedTabs
            tabs={VIEWS.map(([v, label]) => ({
              href: `/mis-reportes?ver=${v}`,
              label,
              count: counts[v],
              active: v === view,
            }))}
          />
        </div>
      </PageHeader>
      <div className="flex flex-col gap-3 p-4">
        {typeof existente === "string" && (
          <Notice>Ese problema ya está reportado con el código {existente}.</Notice>
        )}
        {reports.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <p>
              {view === "todos"
                ? "Aún no has reportado nada. Empieza con una foto."
                : "No hay reportes en esta pestaña."}
            </p>
            <Link href="/reportar" className={buttonVariants()}>
              Reportar un problema
            </Link>
          </div>
        )}
        {reports.map((report) => {
          const step = progressStep(report.status);
          return (
            <Link
              key={report.id}
              href={`/mis-reportes/${report.id}`}
              className="flex gap-3 rounded-card border border-border bg-surface p-3 shadow-card"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-field bg-primary-soft text-primary">
                <CategoryIcon category={report.category} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                  <span className="font-semibold">{CATEGORY_LABEL[report.category]}</span>
                  <StatusBadge status={report.status} />
                </span>
                <span className="block truncate text-[13px] text-text-muted">
                  {ancestry(nodes, report.locationId)
                    .slice(0, 2)
                    .map((n) => n.name)
                    .join(" · ")}
                </span>
                <span className="block text-xs text-text-muted">
                  {report.code} · {formatDateTime(report.createdAt)}
                </span>
                {step !== null && (
                  <span
                    role="img"
                    aria-label={`Paso ${step + 1} de ${PROGRESS_STEPS.length}`}
                    className="mt-2 block h-1.5 overflow-hidden rounded-full bg-border"
                  >
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${((step + 1) / PROGRESS_STEPS.length) * 100}%` }}
                    />
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
