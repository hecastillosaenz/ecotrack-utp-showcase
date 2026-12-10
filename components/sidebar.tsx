"use client";

import { ChartColumn, Inbox, Leaf, ListChecks, Map, Sprout } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = {
  maintenance: [
    { href: "/mantenimiento", label: "Mi trabajo", Icon: Inbox },
    { href: "/mantenimiento?tab=asignadas", label: "Mis tareas", Icon: ListChecks },
  ],
  authority: [
    { href: "/autoridad", label: "Indicadores", Icon: ChartColumn },
    { href: "/autoridad/ods", label: "ODS", Icon: Sprout },
    { href: "/autoridad/mapa", label: "Mapa", Icon: Map },
  ],
};

/** Riel de navegación de escritorio para los roles internos. */
export function Sidebar({ area }: { area: keyof typeof LINKS }) {
  const path = usePathname();
  const mine = useSearchParams().get("tab") === "asignadas";
  const current = mine ? `${path}?tab=asignadas` : path;
  return (
    <aside className="bg-sidebar text-white md:w-[84px] md:shrink-0">
      <div className="flex items-center gap-2 p-2 md:sticky md:top-0 md:h-dvh md:flex-col md:items-center md:px-2 md:py-4">
        <Link
          href={LINKS[area][0].href}
          aria-label="EcoTrack UTP"
          className="flex size-11 items-center justify-center rounded-xl bg-accent-lime text-sidebar"
        >
          <Leaf aria-hidden size={22} />
        </Link>
        <nav aria-label="Principal" className="flex flex-1 gap-1 md:mt-6 md:w-full md:flex-none md:flex-col">
          {LINKS[area].map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={current === href ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold md:flex-none",
                current === href ? "bg-white/15 text-accent-lime" : "text-white/80 hover:bg-white/10",
              )}
            >
              <Icon aria-hidden size={20} /> {label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
