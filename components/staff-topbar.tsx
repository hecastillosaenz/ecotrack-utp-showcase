import { Suspense } from "react";
import type { Alerts } from "@/lib/queries/alerts";
import { NotificationsMenu } from "./notifications-menu";
import { SearchBox } from "./search-box";
import { UserMenu } from "./user-menu";

const AREA_LABEL = { maintenance: "Mantenimiento", authority: "Autoridad universitaria" };

/** Barra superior de escritorio: sección, búsqueda (mantenimiento), avisos y usuario. */
export function StaffTopbar({
  area,
  alerts,
}: {
  area: "maintenance" | "authority";
  alerts?: Alerts;
}) {
  return (
    <header className="sticky top-0 z-10 flex min-h-16 items-center gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur md:px-8">
      <p className="text-xs font-bold tracking-[0.14em] text-text-muted uppercase">{AREA_LABEL[area]}</p>
      <div className="flex flex-1 justify-center">
        {area === "maintenance" && (
          <Suspense>
            <SearchBox />
          </Suspense>
        )}
      </div>
      {alerts && (
        <Suspense>
          <NotificationsMenu alerts={alerts} />
        </Suspense>
      )}
      <UserMenu staff />
    </header>
  );
}
