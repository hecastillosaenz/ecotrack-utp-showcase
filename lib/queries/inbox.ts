import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { Category } from "@/lib/domain/categories";
import type { Priority } from "@/lib/domain/priority";
import type { Status } from "@/lib/domain/status-labels";

export type InboxFilters = {
  status?: Status;
  category?: Category;
  building?: string;
  priority?: Priority;
  received?: boolean;
  assigneeId?: string;
  overdue?: boolean;
  q?: string;
};

type Row = {
  id: string;
  code: string;
  category: Category;
  status: Status;
  priority: Priority;
  has_risk: boolean;
  created_at: string;
  building_name: string;
  floor_name: string | null;
  space_name: string | null;
  assignee_label: string | null;
  sla_hours: number;
  overdue: boolean;
  photo_key: string | null;
  /** Cuántas cumplen el filtro, aunque `limit` devuelva menos. */
  total: number;
};

/** Código o lugar; los comodines de LIKE que escriba la persona se toman como texto. */
function matches(text: string) {
  const like = `%${text.replace(/[\\%_]/g, "\\$&")}%`;
  return sql`(code ilike ${like} or building_name ilike ${like} or floor_name ilike ${like} or space_name ilike ${like})`;
}

/** Sin filtro de estado solo salen las abiertas. */
export function queryInbox(f: InboxFilters, limit?: number) {
  const where = [
    f.status ? sql`status = ${f.status}` : sql`status not in ('resolved', 'duplicate', 'cancelled')`,
    f.category && sql`category = ${f.category}`,
    f.building && sql`building_id = ${f.building}`,
    f.priority && sql`priority = ${f.priority}`,
    f.received && sql`status = 'received'`,
    f.assigneeId && sql`assignee_id = ${f.assigneeId}`,
    f.overdue && sql`overdue`,
    f.q && matches(f.q),
  ].filter((part) => !!part);
  // El desempate por id evita que el corte repita o salte filas.
  return db.execute<Row>(
    sql`select *, count(*) over()::int as total from inbox
      where ${sql.join(where, sql` and `)}
      order by priority, created_at, id
      ${limit ? sql`limit ${limit}` : sql``}`,
  );
}

export async function inboxCounts(userId: string) {
  const [row] = await db.execute<{
    to_validate: number;
    mine: number;
    in_progress: number;
    overdue: number;
    open: number;
  }>(sql`
    select count(*) filter (where status = 'received')::int as to_validate,
           count(*) filter (where assignee_id = ${userId}
             and status not in ('resolved', 'duplicate', 'cancelled'))::int as mine,
           count(*) filter (where status = 'in_progress')::int as in_progress,
           count(*) filter (where overdue)::int as overdue,
           count(*) filter (where status not in ('resolved', 'duplicate', 'cancelled'))::int as open
    from inbox`);
  return row;
}
