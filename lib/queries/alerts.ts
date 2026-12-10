import { CATEGORY_LABEL } from "@/lib/domain/categories";
import { dueLabel, upcomingDue } from "@/lib/domain/due";
import { queryInbox } from "./inbox";

export type AlertItem = { id: string; code: string; category: string; place: string; due: string };

/** Avisos de mantenimiento: lo vencido, lo recibido por validar y lo que vence pronto. */
export async function loadAlerts() {
  const rows = await queryInbox({});
  const item = (row: (typeof rows)[number]): AlertItem => ({
    id: row.id,
    code: row.code,
    category: CATEGORY_LABEL[row.category],
    place: [row.building_name, row.floor_name, row.space_name].filter(Boolean).join(" · "),
    due: dueLabel(new Date(row.created_at), row.sla_hours, row.overdue),
  });
  const overdue = rows.filter((r) => r.overdue);
  // Lo vencido ya se avisa arriba: cada incidencia cuenta una sola vez.
  const toValidate = rows.filter((r) => r.status === "received" && !r.overdue);
  const soon = upcomingDue(
    rows.map((r) => ({ row: r, createdAt: new Date(r.created_at), slaHours: r.sla_hours, overdue: r.overdue })),
    3,
  ).map((x) => x.row);
  return {
    overdue: overdue.slice(0, 5).map(item),
    overdueTotal: overdue.length,
    toValidate: toValidate.slice(0, 4).map(item),
    toValidateTotal: toValidate.length,
    soon: soon.map(item),
  };
}

export type Alerts = Awaited<ReturnType<typeof loadAlerts>>;
