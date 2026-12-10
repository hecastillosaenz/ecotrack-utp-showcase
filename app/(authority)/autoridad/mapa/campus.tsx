/* eslint-disable @next/next/no-img-element -- teselas externas y fotos con URL firmada temporal */
import Link from "next/link";
import { frameCampus, shortName, spreadMarkers, tileUrl } from "@/lib/domain/campus-map";
import { cn } from "@/lib/utils";
import { mapHref, strip, type BuildingView } from "./view";

function Marker({ building, state }: { building: BuildingView; state: "on" | "off" | "idle" }) {
  const { total, top, name } = building;
  const cover = building.items.find((i) => i.photoUrl)?.photoUrl;
  return (
    <Link
      href={mapHref({ edificio: building.id })}
      replace
      scroll={false}
      aria-current={state === "on" ? "true" : undefined}
      aria-label={`${name}: ${total} ${total === 1 ? "abierta" : "abiertas"}${top ? `, máxima ${top}` : ""}`}
      className={cn("flex flex-col items-center", state === "off" && "opacity-55 hover:opacity-100")}
    >
      {total > 0 && (
        <>
          <span
            className={cn(
              "relative rounded-2xl border-[3px] bg-surface p-0.5 shadow-lg transition-transform",
              state === "on" ? "size-20 ring-8 ring-primary/25" : "size-14 hover:scale-105 xl:size-16",
            )}
            style={{ borderColor: strip(top) }}
          >
            {cover ? (
              <img src={cover} alt="" className="size-full rounded-xl object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center rounded-xl font-display text-xl font-bold text-white" style={{ background: strip(top) }}>
                {total}
              </span>
            )}
            <span
              className="absolute -top-3 left-1/2 ml-3 whitespace-nowrap rounded-full border-2 border-surface px-1.5 text-[11px] font-bold leading-5 text-white"
              style={{ background: strip(top) }}
            >
              {top} · {total}
            </span>
          </span>
          <span aria-hidden className="-mt-1.5 size-3 rotate-45" style={{ background: strip(top) }} />
        </>
      )}
      <span
        className={cn(
          "mt-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold shadow-md",
          state === "on" ? "bg-text text-white" : "bg-surface text-text",
        )}
      >
        {shortName(name)}
      </span>
    </Link>
  );
}

/** Teselas atenuadas y un marcador por edificio; el encuadre se escala al espacio libre. */
export function Campus({ buildings, selectedId }: { buildings: BuildingView[]; selectedId?: string }) {
  const located = buildings.filter((b) => b.lat !== null && b.lng !== null);
  const frame = frameCampus(located.map((b) => ({ lat: b.lat!, lng: b.lng! })));
  if (!frame) return <p className="absolute right-8 top-8 text-sm text-text-muted">Aún no hay coordenadas de los edificios.</p>;
  const spots = spreadMarkers(located.map((b) => frame.place({ lat: b.lat!, lng: b.lng! })));
  const x = (value: number) => `${(value / frame.width) * 100}%`;
  const y = (value: number) => `${(value / frame.height) * 100}%`;

  return (
    <div className="absolute bottom-14 left-[372px] top-0 right-0 flex items-center justify-center [container-type:size] xl:bottom-0 xl:left-[428px]">
      <div
        role="group"
        aria-label="Mapa de edificios"
        className="relative shrink-0"
        style={{
          width: `min(100cqw, ${(frame.width / frame.height) * 100}cqh, ${frame.width}px)`,
          aspectRatio: `${frame.width} / ${frame.height}`,
        }}
      >
        <div aria-hidden className="absolute inset-0 [filter:saturate(.3)_brightness(1.05)_contrast(.93)]">
          {frame.tiles.map((tile) => (
            <img
              key={`${tile.x}/${tile.y}`}
              src={tileUrl(frame.zoom, tile)}
              alt=""
              loading="lazy"
              className="absolute max-w-none"
              style={{ left: x(tile.left), top: y(tile.top), width: `calc(${x(256)} + 0.5px)`, height: `calc(${y(256)} + 0.5px)` }}
            />
          ))}
        </div>
        {located.map((building, i) => (
          <div
            key={building.id}
            className={cn("absolute -translate-x-1/2 -translate-y-[calc(100%-24px)]", building.id === selectedId && "z-[1]")}
            style={{ left: x(spots[i].x), top: y(spots[i].y) }}
          >
            <Marker building={building} state={!selectedId ? "idle" : building.id === selectedId ? "on" : "off"} />
          </div>
        ))}
      </div>
    </div>
  );
}
