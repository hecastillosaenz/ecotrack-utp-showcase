import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { z } from "zod";
import { PageHeader } from "@/components/page-header";
import { Photo } from "@/components/photo";
import { StatusBadge } from "@/components/status-badge";
import { StatusProgress } from "@/components/status-progress";
import { Timeline } from "@/components/timeline";
import { Card } from "@/components/ui/card";
import { db } from "@/db";
import { incidents } from "@/db/schema";
import { requirePage } from "@/lib/auth";
import { CATEGORY_LABEL } from "@/lib/domain/categories";
import { formatDateTime } from "@/lib/domain/format";
import { isOpen } from "@/lib/domain/status-labels";
import { eventTitle, visibleToStudent } from "@/lib/domain/timeline";
import { getPhotos, getTimeline } from "@/lib/queries/incidents";
import { loadLocations, locationLabel } from "@/lib/queries/locations";
import { viewUrlOrNull } from "@/lib/storage";
import { TrackView } from "./track-view";

export default async function ReportDetailPage({ params }: PageProps<"/mis-reportes/[id]">) {
  const user = await requirePage("student");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  // El filtro por reporter_id hace que un reporte ajeno sea "No encontrado".
  const [incident] = await db
    .select()
    .from(incidents)
    .where(and(eq(incidents.id, id), eq(incidents.reporterId, user.id)));
  if (!incident) notFound();

  const [photos, events, nodes] = await Promise.all([getPhotos(id), getTimeline(id), loadLocations()]);
  const report = photos.find((p) => p.kind === "report");
  const closure = photos.findLast((p) => p.kind === "closure");
  const [reportUrl, closureUrl] = await Promise.all([
    viewUrlOrNull(report?.storageKey),
    viewUrlOrNull(closure?.storageKey),
  ]);
  const lastResolved = events.findLast((e) => e.toStatus === "resolved");

  return (
    <main>
      <TrackView />
      <PageHeader title={incident.code} back="/mis-reportes" />
      <div className="flex flex-col gap-4 p-4">
        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <StatusBadge status={incident.status} />
            <span className="text-xs text-text-muted">{formatDateTime(incident.createdAt)}</span>
          </div>
          <StatusProgress status={incident.status} />
        </Card>
        <Photo url={reportUrl} alt="Foto del reporte" className="aspect-4/3 w-full rounded-card" />
        <Card>
          <p className="font-semibold">{CATEGORY_LABEL[incident.category]}</p>
          <p className="text-sm text-text-muted">{locationLabel(nodes, incident.locationId)}</p>
          {incident.description && <p className="mt-2 text-sm">{incident.description}</p>}
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-semibold">Seguimiento</h2>
          <Timeline
            open={isOpen(incident.status)}
            items={events.filter(visibleToStudent).map((event) => ({
              id: event.id,
              title: eventTitle(event, false),
              date: event.createdAt,
              actor: event.actorRole === "student" ? "Tú" : "Mantenimiento",
              note: event.toStatus === "resolved" ? event.note : null,
              photoUrl: event.id === lastResolved?.id ? closureUrl : null,
            }))}
          />
        </Card>
      </div>
    </main>
  );
}
