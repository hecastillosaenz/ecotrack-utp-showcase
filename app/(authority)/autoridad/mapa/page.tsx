import { z } from "zod";
import { requirePage } from "@/lib/auth";
import { markerSummary } from "@/lib/domain/campus-map";
import { CATEGORIES } from "@/lib/domain/categories";
import { dueLabel } from "@/lib/domain/due";
import { isSampleKey } from "@/lib/domain/photo";
import { PRIORITIES, PRIORITY_LABEL } from "@/lib/domain/priority";
import { openCases } from "@/lib/queries/analytics";
import { loadLocations } from "@/lib/queries/locations";
import { viewUrlOrNull } from "@/lib/storage";
import { Campus } from "./campus";
import { BuildingPanel, Overview, Preview } from "./panel";
import { mapHref, strip, type BuildingView } from "./view";

const optional = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined);
const mapParams = z.object({
  edificio: optional(z.string()),
  categoria: optional(z.enum(CATEGORIES)),
  caso: optional(z.string()),
});

type Row = Awaited<ReturnType<typeof openCases>>[number];

const realPhoto = (row: Row) => (row.photo_key && !isSampleKey(row.photo_key) ? row.photo_key : null);

/** Firma solo lo que se va a ver: tres por edificio y todas las del elegido. */
async function signPhotos(rows: Row[], selectedId?: string) {
  const perBuilding = new Map<string, number>();
  const wanted = rows.filter((row) => {
    if (!realPhoto(row)) return false;
    const count = (perBuilding.get(row.building_id) ?? 0) + 1;
    perBuilding.set(row.building_id, count);
    return row.building_id === selectedId || count <= 3;
  });
  return new Map(await Promise.all(wanted.map(async (row) => [row.code, await viewUrlOrNull(realPhoto(row))] as const)));
}

export default async function MapPage({ searchParams }: PageProps<"/autoridad/mapa">) {
  await requirePage("authority");
  const { edificio, categoria, caso } = mapParams.parse(await searchParams);
  const [rows, nodes] = await Promise.all([openCases(), loadLocations()]);
  const urls = await signPhotos(rows, edificio);

  const buildings: BuildingView[] = nodes
    .filter((n) => n.level === "building")
    .map((node) => {
      const items = rows
        .filter((row) => row.building_id === node.id)
        .map((row) => ({
          code: row.code,
          category: row.category,
          status: row.status,
          priority: row.priority,
          createdAt: new Date(row.created_at),
          due: dueLabel(new Date(row.created_at), row.sla_hours, row.overdue),
          overdue: row.overdue,
          floor: row.floor_name,
          space: row.space_name,
          photoUrl: urls.get(row.code) ?? null,
        }));
      return { id: node.id, name: node.name, lat: node.lat, lng: node.lng, items, ...markerSummary(items) };
    })
    // Primero lo más urgente; a igual prioridad, el que acumula más.
    .sort((a, b) => (a.top ?? "P9").localeCompare(b.top ?? "P9") || b.total - a.total);

  const selected = buildings.find((b) => b.id === edificio);
  const opened = selected?.items.find((i) => i.code === caso);
  const synthetic = rows.some((r) => r.is_synthetic);

  return (
    <div className="relative -m-4 h-[calc(100dvh-4rem-1px)] min-h-[620px] overflow-hidden bg-border md:-m-8">
      <Campus buildings={buildings} selectedId={selected?.id} />
      <section className="absolute inset-y-4 left-4 z-[2] flex w-[340px] flex-col overflow-hidden rounded-card bg-surface shadow-2xl xl:w-[396px]">
        {selected ? (
          <BuildingPanel building={selected} category={categoria} openCode={opened?.code} synthetic={synthetic} />
        ) : (
          <Overview buildings={buildings} synthetic={synthetic} />
        )}
      </section>
      {opened && <Preview item={opened} closeHref={mapHref({ edificio: selected!.id, categoria })} />}
      <div className="absolute bottom-4 right-4 z-[2] flex flex-col items-end gap-2">
        <p className="rounded-md bg-surface/90 px-2 py-0.5 text-[11px] text-text-muted">
          Mapa ©{" "}
          <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            OpenStreetMap contributors
          </a>
        </p>
        <ul className="flex gap-3 rounded-xl bg-surface px-3.5 py-2 text-xs font-semibold shadow-lg">
          {PRIORITIES.map((p) => (
            <li key={p} className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-full" style={{ background: strip(p) }} />
              {p} · {PRIORITY_LABEL[p]}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
