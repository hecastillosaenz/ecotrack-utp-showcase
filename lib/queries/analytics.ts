import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { Category } from "@/lib/domain/categories";
import type { Priority } from "@/lib/domain/priority";
import type { Status } from "@/lib/domain/status-labels";

// Autoridad nunca lee datos de quien reporta: agregados y, para el mapa, openCases() (HU-06).

export type Filter = { weeks?: number; category?: Category; building?: string };

const since = (weeks: number) => sql`now() - make_interval(weeks => ${weeks}::int)`;

function where({ weeks, category, building }: Filter) {
  const parts = [
    weeks ? sql`created_at >= ${since(weeks)}` : sql`true`,
    category ? sql`category = ${category}` : sql`true`,
    building ? sql`building_id = ${building}` : sql`true`,
  ];
  return sql.join(parts, sql` and `);
}

export async function kpiSummary({ weeks, category, building }: Filter) {
  const [row] = await db.execute<{
    reports: number;
    resolved: number;
    pct_on_time: number | null;
    median_resolution_hours: number | null;
    median_assignment_hours: number | null;
    recurrence_pct: number | null;
    has_synthetic: boolean;
  }>(sql`select * from kpi_summary(
    ${weeks ? since(weeks) : sql`null`}, null, ${category ?? null}, ${building ?? null})`);
  return row;
}

export async function createdDates(filter: Filter) {
  const rows = await db.execute<{ created_at: string }>(
    sql`select created_at from incident_metrics where ${where(filter)}`,
  );
  return rows.map((r) => new Date(r.created_at));
}

export function byBuilding(filter: Filter) {
  return db.execute<{ building_name: string; total: number; median_hours: number | null }>(sql`
    select building_name, count(*)::int as total,
           (percentile_cont(0.5) within group (order by hours_to_resolve))::float8 as median_hours
    from incident_metrics where ${where(filter)}
    group by building_id, building_name order by total desc, building_name`);
}

export function byCategory(filter: Filter) {
  return db.execute<{ category: Category; total: number }>(sql`
    select category, count(*)::int as total from incident_metrics
    where ${where(filter)} group by category order by category`);
}

export function exportRows(filter: Filter) {
  return db.execute<Record<string, string | number | boolean | null>>(sql`
    select building_name as edificio, category as categoria, count(*)::int as incidencias,
           count(*) filter (where status = 'resolved')::int as resueltas,
           count(*) filter (where on_time)::int as resueltas_en_plazo,
           round((percentile_cont(0.5) within group (order by hours_to_resolve))::numeric, 1)::float8
             as mediana_horas_resolucion,
           is_synthetic
    from incident_metrics where ${where(filter)}
    group by building_name, category, is_synthetic order by building_name, category`);
}

export async function odsSummary(categories: Category[]) {
  const list = sql.join(categories.map((c) => sql`${c}`), sql`, `);
  const [row] = await db.execute<{
    total: number;
    resolved: number;
    on_time: number;
    median_hours: number | null;
    has_synthetic: boolean;
  }>(sql`
    select count(*)::int as total,
           count(*) filter (where status = 'resolved')::int as resolved,
           count(*) filter (where on_time)::int as on_time,
           (percentile_cont(0.5) within group (order by hours_to_resolve))::float8 as median_hours,
           coalesce(bool_or(is_synthetic), false) as has_synthetic
    from incident_metrics where category in (${list})`);
  return row;
}

/**
 * Incidencias abiertas para el mapa (HU-84 y HU-85). La lista de columnas es el permiso:
 * ni informante, ni descripción, ni identificadores internos.
 */
export function openCases() {
  return db.execute<{
    code: string;
    category: Category;
    status: Status;
    priority: Priority;
    created_at: string;
    sla_hours: number;
    overdue: boolean;
    building_id: string;
    floor_name: string | null;
    space_name: string | null;
    photo_key: string | null;
    is_synthetic: boolean;
  }>(sql`
    select code, category, status, priority, created_at, sla_hours, overdue,
           building_id, floor_name, space_name, photo_key, is_synthetic
    from inbox where status not in ('resolved', 'duplicate', 'cancelled')
    order by priority, created_at, code`);
}
