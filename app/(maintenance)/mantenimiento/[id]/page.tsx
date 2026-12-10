import { CalendarClock, ChevronLeft, MapPin, Sparkles, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CategoryIcon } from "@/components/category-icon";
import { Photo } from "@/components/photo";
import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { Timeline } from "@/components/timeline";
import { Card } from "@/components/ui/card";
import { Avatar, SlaBar } from "@/components/work-card";
import { requirePage } from "@/lib/auth";
import { CATEGORY_LABEL } from "@/lib/domain/categories";
import { dueLabel } from "@/lib/domain/due";
import { formatDateTime } from "@/lib/domain/format";
import { isOpen } from "@/lib/domain/status-labels";
import { eventTitle } from "@/lib/domain/timeline";
import { ActionPanel } from "./action-panel";
import { loadDetail } from "./load";
import { PriorityForm } from "./priority-form";

export default async function DetailPage({ params }: PageProps<"/mantenimiento/[id]">) {
  await requirePage("maintenance");
  const { id } = await params;
  const detail = z.uuid().safeParse(id).success ? await loadDetail(id) : null;
  if (!detail) notFound();
  const { incident, task, events, similar, duplicates, original, photos } = detail;
  const report = photos.find((p) => p.kind === "report");
  const closure = photos.findLast((p) => p.kind === "closure");
  const lastResolved = events.findLast((e) => e.toStatus === "resolved");

  const open = isOpen(incident.status);
  const sla = detail.sla;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5">
      <Link href="/mantenimiento" className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-primary">
        <ChevronLeft aria-hidden size={18} /> Bandeja
      </Link>

      <Card className="flex flex-col gap-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {sla && <PriorityBadge priority={sla.priority} />}
              <StatusBadge status={incident.status} staff />
              {incident.isSynthetic && (
                <span className="rounded-full bg-synthetic-bg px-2.5 py-1 text-xs font-semibold text-synthetic-fg">
                  Dato sintético
                </span>
              )}
            </div>
            <h1 className="text-[32px] leading-none font-bold">{incident.code}</h1>
            <p className="flex items-center gap-2 text-lg font-semibold">
              <span className="text-primary">
                <CategoryIcon category={incident.category} size={22} />
              </span>
              {CATEGORY_LABEL[incident.category]}
            </p>
            <p className="flex items-start gap-1.5 text-text-muted">
              <MapPin aria-hidden size={16} className="mt-1 shrink-0" /> {detail.place}
            </p>
          </div>
          <div className="flex w-full flex-col gap-4 sm:w-72">
            {open && sla && (
              <SlaBar
                item={{
                  createdAt: incident.createdAt,
                  slaHours: sla.slaHours,
                  overdue: sla.overdue,
                  due: dueLabel(incident.createdAt, sla.slaHours, sla.overdue),
                }}
              />
            )}
            <div className="flex items-center gap-2 text-sm">
              <Avatar name={task?.assigneeLabel ?? null} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-text-muted">Responsable</span>
                <span className="block truncate font-semibold">{task?.assigneeLabel ?? "Sin asignar"}</span>
              </span>
            </div>
            <p className="flex items-center gap-2 text-xs text-text-muted">
              <CalendarClock aria-hidden size={15} /> Recibida {formatDateTime(incident.createdAt)}
            </p>
          </div>
        </div>
        {incident.hasRisk && (
          <p className="flex items-center gap-2 rounded-field bg-p1-bg p-3 font-semibold text-p1-fg">
            <TriangleAlert aria-hidden size={20} /> Hay riesgo para las personas
          </p>
        )}
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-5">
          <Photo url={report?.url ?? null} alt="Foto del reporte" className="aspect-4/3 w-full rounded-card" />
          <Card>
            <h2 className="mb-3 text-lg font-semibold">Detalle</h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-text-muted">Categoría confirmada</dt>
                <dd className="font-semibold">{CATEGORY_LABEL[incident.category]}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1 text-xs text-text-muted">
                  <Sparkles aria-hidden size={13} /> Sugerido por IA
                </dt>
                <dd className="font-semibold">
                  {incident.categorySuggested ? CATEGORY_LABEL[incident.categorySuggested] : "Sin sugerencia"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-text-muted">Descripción</dt>
                <dd>{incident.description ?? "Sin descripción"}</dd>
              </div>
            </dl>
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-semibold">Historial</h2>
            <Timeline
              open={open}
              items={events.map((event) => ({
                id: event.id,
                title: eventTitle(event, true),
                date: event.createdAt,
                actor: event.actorName,
                note: event.note,
                photoUrl: event.id === lastResolved?.id ? (closure?.url ?? null) : null,
              }))}
            />
          </Card>
        </div>

        <div className="flex flex-col gap-5 lg:sticky lg:top-20">
          <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Acciones</h2>
            <ActionPanel
              incidentId={incident.id}
              status={incident.status}
              assignees={detail.assignees}
              originals={detail.originals}
              likelyOriginal={similar.find((x) => x.createdAt < incident.createdAt)?.id}
            />
          </Card>
          <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Prioridad</h2>
            <div className="flex flex-wrap gap-4 text-xs text-text-muted">
              <div>
                <p>Sugerida</p>
                {incident.suggestedPriority ? <PriorityBadge priority={incident.suggestedPriority} /> : "Sin sugerencia"}
              </div>
              <div>
                <p>Confirmada</p>
                {incident.confirmedPriority ? (
                  <PriorityBadge priority={incident.confirmedPriority} />
                ) : (
                  <span className="font-semibold text-text">Pendiente de confirmar</span>
                )}
              </div>
            </div>
            {incident.suggestedPriorityReason && <p className="text-sm">{incident.suggestedPriorityReason}</p>}
            {open && (
              <PriorityForm
                incidentId={incident.id}
                suggested={incident.suggestedPriority}
                confirmed={incident.confirmedPriority}
              />
            )}
          </Card>
          {(original || duplicates.length > 0 || similar.length > 0) && (
            <Card className="flex flex-col gap-2 text-sm">
              {original && (
                <p>
                  Duplicado de{" "}
                  <Link href={`/mantenimiento/${original.id}`} className="font-semibold text-primary underline">
                    {original.code}
                  </Link>
                </p>
              )}
              {duplicates.length > 0 && (
                <p>
                  Tiene {duplicates.length} {duplicates.length === 1 ? "duplicado" : "duplicados"}:{" "}
                  {duplicates.map((d) => d.code).join(", ")}
                </p>
              )}
              {similar.length > 0 && (
                <>
                  <h2 className="text-lg font-semibold">Posibles duplicados</h2>
                  {similar.map((s) => (
                    <Link key={s.id} href={`/mantenimiento/${s.id}`} className="flex min-h-11 items-center justify-between">
                      <span className="font-semibold text-primary underline">{s.code}</span>
                      <span className="text-xs text-text-muted">{formatDateTime(s.createdAt)}</span>
                    </Link>
                  ))}
                </>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
