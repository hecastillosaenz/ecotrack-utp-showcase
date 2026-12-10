import Link from "next/link";
import { cn } from "@/lib/utils";

export type CounterTab = { href: string; label: string; count: number; color: string; active: boolean };

/** Vistas de la bandeja con su contador de color. El color acompaña al número y al texto, nunca va solo. */
export function CounterTabs({ tabs }: { tabs: CounterTab[] }) {
  return (
    <nav
      aria-label="Vistas de la bandeja"
      className="grid grid-cols-2 overflow-hidden rounded-card border border-border bg-surface shadow-card sm:grid-cols-5"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "flex flex-col items-center gap-2 border-t-4 px-2 py-4 text-center",
            tab.active ? "bg-surface" : "bg-bg/60 hover:bg-surface",
          )}
          style={{ borderTopColor: tab.active ? tab.color : "transparent" }}
        >
          <span
            className="flex h-11 min-w-14 items-center justify-center rounded-lg px-3 font-display text-2xl font-bold text-white"
            style={{ background: tab.color }}
          >
            {tab.count}
          </span>
          <span className="text-xs font-semibold tracking-wide text-text-muted uppercase">{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
