import { CircleCheck, ClipboardList, Repeat2, Timer } from "lucide-react";
import Link from "next/link";
import { SyntheticBanner } from "@/components/banners";
import { StaffPageHeader } from "@/components/staff-page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, inputClass } from "@/components/ui/field";
import { requirePage } from "@/lib/auth";
import { PERIODS, dashboardParams, weeklySeries } from "@/lib/domain/analytics";
import { CATEGORIES, CATEGORY_LABEL, CATEGORY_ODS, type Category } from "@/lib/domain/categories";
import { durationLabel } from "@/lib/domain/format";
import { byBuilding, byCategory, createdDates, exportRows, kpiSummary } from "@/lib/queries/analytics";
import { loadLocations } from "@/lib/queries/locations";
import { Bars, TrendChart } from "./charts";
import { DataTable } from "./data-table";
import { ExportButton } from "./export-button";

const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value)} %`);

const odsTag = (ods: number[]) => (ods.length ? ` · ODS ${ods.join(" y ")}` : "");

function KpiCard({
  label,
  value,
  note,
  tint,
  icon: Icon,
}: {
  label: string;
  value: string;
  note: string;
  tint: string;
  icon: typeof Timer;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-5 shadow-card" title={note}>
      <div className="flex items-center gap-3">
        <span className={`flex size-11 items-center justify-center rounded-field ${tint}`}>
          <Icon aria-hidden size={22} />
        </span>
        <p className="text-sm font-semibold">{label}</p>
      </div>
      <p className="font-display text-4xl leading-none font-bold">{value}</p>
      <p className="text-xs text-text-muted">{note}</p>
    </div>
  );
}

export default async function DashboardPage({ searchParams }: PageProps<"/autoridad">) {
  await requirePage("authority");
  const { periodo, categoria, edificio } = dashboardParams.parse(await searchParams);
  const weeks = Number(periodo);
  const filter = { weeks, category: categoria, building: edificio };
  const [kpi, dates, buildings, categories, rows, nodes] = await Promise.all([
    kpiSummary(filter),
    // El doble de semanas para comparar con el período anterior.
    createdDates({ ...filter, weeks: weeks * 2 }),
    byBuilding(filter),
    byCategory(filter),
    exportRows(filter),
    loadLocations(),
  ]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <StaffPageHeader
        title="Indicadores"
        description="Cómo se atienden los problemas ambientales del campus: cuántos llegan, qué tan rápido se resuelven y dónde se repiten."
      >
        <ExportButton rows={[...rows]} />
      </StaffPageHeader>
      {kpi.has_synthetic && <SyntheticBanner />}

      <form
        method="get"
        className="grid items-end gap-3 rounded-card border border-border bg-surface p-4 shadow-card sm:grid-cols-[1fr_1fr_1fr_auto_auto]"
      >
        <Field label="Período" htmlFor="periodo">
          <select id="periodo" name="periodo" defaultValue={periodo} key={periodo} className={inputClass}>
            {Object.entries(PERIODS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Edificio" htmlFor="edificio">
          <select id="edificio" name="edificio" defaultValue={edificio ?? ""} key={edificio} className={inputClass}>
            <option value="">Todos</option>
            {nodes
              .filter((n) => n.level === "building")
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Categoría" htmlFor="categoria">
          <select id="categoria" name="categoria" defaultValue={categoria ?? ""} key={categoria} className={inputClass}>
            <option value="">Todas</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </Field>
        <Button type="submit">Aplicar</Button>
        <Link href="/autoridad" className="flex min-h-13 items-center justify-center text-sm font-semibold text-primary underline">
          Limpiar
        </Link>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Reportes" value={String(kpi.reports)} note="Incidencias creadas en el período." tint="bg-st-validated-bg text-st-validated-fg" icon={ClipboardList} />
        <KpiCard
          label="Resuelto en plazo"
          value={percent(kpi.pct_on_time)}
          note="De las resueltas, las que cumplieron el plazo de su prioridad."
          tint="bg-st-resolved-bg text-st-resolved-fg"
          icon={CircleCheck}
        />
        <KpiCard
          label="Tiempo mediano de resolución"
          value={durationLabel(kpi.median_resolution_hours)}
          note="Desde el reporte hasta el cierre. Excluye abiertas, duplicadas y canceladas."
          tint="bg-st-assigned-bg text-st-assigned-fg"
          icon={Timer}
        />
        <KpiCard
          label="Reincidencia"
          value={percent(kpi.recurrence_pct)}
          note="Ubicaciones con más de un caso de la misma categoría, sobre las ubicaciones con casos."
          tint="bg-st-progress-bg text-st-progress-fg"
          icon={Repeat2}
        />
      </div>

      {kpi.reports === 0 ? (
        <p className="py-10 text-center">No hay incidencias con estos filtros.</p>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <Card className="xl:col-span-2">
            <h2 className="mb-2 text-lg font-semibold">Reportes por semana</h2>
            <TrendChart data={weeklySeries(dates, weeks, new Date())} />
          </Card>
          <Card>
            <h2 className="mb-2 text-lg font-semibold">Por edificio</h2>
            <Bars
              labelWidth={250}
              data={buildings.map((b) => ({ name: b.building_name, total: b.total, medianHours: b.median_hours }))}
            />
          </Card>
          <Card>
            <h2 className="mb-2 text-lg font-semibold">Por categoría y ODS</h2>
            <Bars
              labelWidth={250}
              data={categories.map((c) => ({
                name: `${CATEGORY_LABEL[c.category]}${odsTag(CATEGORY_ODS[c.category])}`,
                total: c.total,
              }))}
            />
          </Card>
          <DataTable
            rows={rows.map((r) => ({
              building: String(r.edificio),
              category: r.categoria as Category,
              total: Number(r.incidencias),
              resolved: Number(r.resueltas),
              onTime: Number(r.resueltas_en_plazo),
            }))}
          />
        </div>
      )}
    </div>
  );
}
