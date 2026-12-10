/* eslint-disable @next/next/no-img-element -- URL firmada y temporal */
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { SyntheticBanner } from "@/components/banners";
import { CategoryIcon } from "@/components/category-icon";
import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { shortName } from "@/lib/domain/campus-map";
import { CATEGORIES, CATEGORY_LABEL, type Category } from "@/lib/domain/categories";
import { ageLabel } from "@/lib/domain/format";
import { cn } from "@/lib/utils";
import { mapHref, openText, strip, type BuildingView, type CaseView } from "./view";

function Kpi({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-xl border border-border px-3 py-2">
      <p className={cn("font-display text-2xl font-bold leading-tight", tone)}>{value}</p>
      <p className="text-xs text-text-muted">{label}</p>
    </div>
  );
}

function BuildingRow({ building }: { building: BuildingView }) {
  const photos = building.items.filter((i) => i.photoUrl).slice(0, 3);
  return (
    <li>
      <Link
        href={mapHref({ edificio: building.id })}
        replace
        scroll={false}
        className="flex min-h-16 items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-primary-soft"
      >
        <span aria-hidden className="w-1.5 self-stretch rounded-full" style={{ background: strip(building.top) }} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{shortName(building.name)}</span>
          <span className="block text-xs text-text-muted">
            {building.total ? openText(building.items) : "Sin incidencias abiertas."}
          </span>
        </span>
        <span aria-hidden className="flex shrink-0 pl-2.5">
          {photos.map((item) => (
            <img key={item.code} src={item.photoUrl!} alt="" className="-ml-2.5 size-9 max-w-none rounded-lg border-2 border-surface object-cover" />
          ))}
        </span>
        <ChevronRight aria-hidden size={18} className="text-text-muted" />
      </Link>
    </li>
  );
}

export function Overview({ buildings, synthetic }: { buildings: BuildingView[]; synthetic: boolean }) {
  const cases = buildings.flatMap((b) => b.items);
  const located = buildings.filter((b) => b.lat !== null && b.lng !== null);
  const unlocated = buildings.filter((b) => b.lat === null || b.lng === null);
  return (
    <>
      <header className="flex flex-col gap-3 border-b border-border p-5">
        <div>
          <h1 className="text-2xl font-bold">Mapa del campus</h1>
          <p className="text-sm text-text-muted">Dónde están los problemas abiertos y cómo se ven.</p>
        </div>
        {synthetic && <SyntheticBanner />}
        <div className="grid grid-cols-3 gap-2">
          <Kpi label="Abiertas" value={cases.length} />
          <Kpi label="Críticas" value={cases.filter((c) => c.priority === "P1").length} tone="text-p1-strip" />
          <Kpi label="Fuera de plazo" value={cases.filter((c) => c.overdue).length} tone="text-p2-strip" />
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-2.5">
        <ul className="divide-y divide-border">
          {located.map((b) => (
            <BuildingRow key={b.id} building={b} />
          ))}
        </ul>
        {unlocated.length > 0 && (
          <>
            <p className="px-2.5 pt-3 text-sm font-semibold">Sin ubicación en el mapa</p>
            <ul>
              {unlocated.map((b) => (
                <BuildingRow key={b.id} building={b} />
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}

function CaseCard({ item, href, selected }: { item: CaseView; href: string; selected: boolean }) {
  return (
    <li>
      <Link
        href={href}
        replace
        scroll={false}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "relative block h-40 overflow-hidden rounded-xl bg-border hover:ring-2 hover:ring-primary",
          selected && "ring-[3px] ring-primary",
        )}
      >
        {item.photoUrl ? (
          <img src={item.photoUrl} alt="" className="size-full object-cover" />
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-1 pb-10 text-xs text-text-muted">
            <CategoryIcon category={item.category} size={24} /> Sin foto real
          </span>
        )}
        <span className="absolute left-1.5 top-1.5">
          <PriorityBadge priority={item.priority} />
        </span>
        <span className="absolute inset-x-1.5 bottom-1.5 rounded-lg bg-surface/95 px-2 py-1.5">
          <span className="block truncate text-xs font-semibold">{CATEGORY_LABEL[item.category]}</span>
          <span className="block truncate text-[11px] text-text-muted">
            {item.floor ?? "Sin piso indicado"} · {ageLabel(item.createdAt)}
          </span>
          {item.overdue && <span className="block text-[11px] font-semibold text-danger">{item.due}</span>}
        </span>
      </Link>
    </li>
  );
}

export function BuildingPanel({
  building,
  category,
  openCode,
  synthetic,
}: {
  building: BuildingView;
  category?: Category;
  openCode?: string;
  synthetic: boolean;
}) {
  const shown = category ? building.items.filter((i) => i.category === category) : building.items;
  const chips = [
    { value: undefined, label: "Todas", count: building.total },
    ...CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABEL[c], count: building.items.filter((i) => i.category === c).length })).filter(
      (c) => c.count > 0,
    ),
  ];
  return (
    <>
      <header className="flex flex-col gap-2 border-b border-border p-5">
        <Link href={mapHref({})} replace scroll={false} className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
          <ChevronLeft aria-hidden size={16} /> Todos los edificios
        </Link>
        <h1 className="text-xl font-bold">{building.name}</h1>
        <p className="text-sm text-text-muted">{building.total ? openText(building.items) : "Sin incidencias abiertas."}</p>
        {synthetic && <SyntheticBanner />}
        {building.total > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <li key={chip.label}>
                <Link
                  href={mapHref({ edificio: building.id, categoria: chip.value })}
                  replace
                  scroll={false}
                  aria-current={chip.value === category ? "true" : undefined}
                  className={cn(
                    "flex min-h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold",
                    chip.value === category ? "border-text bg-text text-white" : "border-border text-text-muted hover:border-primary",
                  )}
                >
                  {chip.label} {chip.count}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>
      <ul className="grid flex-1 auto-rows-min grid-cols-2 gap-2.5 overflow-y-auto p-3">
        {shown.map((item) => (
          <CaseCard
            key={item.code}
            item={item}
            href={mapHref({ edificio: building.id, categoria: category, caso: item.code })}
            selected={item.code === openCode}
          />
        ))}
      </ul>
    </>
  );
}

export function Preview({ item, closeHref }: { item: CaseView; closeHref: string }) {
  const place = [item.floor, item.space, item.code].filter(Boolean).join(" · ");
  return (
    <aside aria-label={CATEGORY_LABEL[item.category]} className="absolute right-4 top-4 z-[3] w-72 overflow-hidden rounded-card bg-surface shadow-2xl xl:w-80">
      <Link
        href={closeHref}
        replace
        scroll={false}
        aria-label="Cerrar"
        className="absolute right-2.5 top-2.5 flex size-9 items-center justify-center rounded-full bg-surface shadow-md"
      >
        <X aria-hidden size={18} />
      </Link>
      {item.photoUrl ? (
        <img src={item.photoUrl} alt={`Foto del caso ${item.code}`} className="h-48 w-full bg-text/90 object-contain xl:h-56" />
      ) : (
        <p className="flex h-40 flex-col items-center justify-center gap-2 bg-border text-sm text-text-muted">
          <CategoryIcon category={item.category} size={32} /> Sin foto real
        </p>
      )}
      <div className="flex flex-col gap-2 p-4">
        <h2 className="text-lg font-semibold">{CATEGORY_LABEL[item.category]}</h2>
        <p className="text-sm text-text-muted">{place}</p>
        <div className="flex flex-wrap items-center gap-2">
          <PriorityBadge priority={item.priority} />
          <StatusBadge status={item.status} staff />
          <span className={cn("text-xs font-semibold", item.overdue ? "text-danger" : "text-text-muted")}>{item.due}</span>
        </div>
      </div>
    </aside>
  );
}
