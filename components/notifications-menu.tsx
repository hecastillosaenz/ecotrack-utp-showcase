"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Alerts, AlertItem } from "@/lib/queries/alerts";

function Group({ title, total, items }: { title: string; total: number; items: AlertItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="border-t border-border py-2 first:border-t-0">
      <h3 className="px-3 py-1 text-xs font-semibold tracking-wide text-text-muted uppercase">
        {title} ({total})
      </h3>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <Link href={`/mantenimiento/${item.id}`} className="block rounded-lg px-3 py-2 hover:bg-primary-soft">
              <span className="flex items-center justify-between gap-3 text-sm font-semibold">
                <span className="truncate">
                  {item.code} · {item.category}
                </span>
                <span className="shrink-0 text-xs">{item.due}</span>
              </span>
              <span className="block truncate text-xs text-text-muted">{item.place}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Campana de avisos: se cierra al navegar, con Escape y al hacer clic fuera. */
export function NotificationsMenu({ alerts }: { alerts: Alerts }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  const query = useSearchParams().toString();
  const count = alerts.overdueTotal + alerts.toValidateTotal;

  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [path, query]);

  useEffect(() => {
    const close = (event: Event) => {
      if (ref.current && !ref.current.contains(event.target as Node)) ref.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && ref.current) ref.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary
        aria-label={count > 0 ? `Avisos: ${count} pendientes` : "Avisos: ninguno"}
        className="relative flex size-11 list-none items-center justify-center rounded-full text-text-muted hover:bg-primary-soft"
      >
        <Bell aria-hidden size={20} />
        {count > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-1 flex min-w-5 items-center justify-center rounded-full bg-p1-strip px-1 text-[11px] font-bold text-white"
          >
            {count}
          </span>
        )}
      </summary>
      <div className="absolute top-12 right-0 z-30 w-[24rem] max-w-[calc(100vw-2rem)] rounded-card border border-border bg-surface shadow-lg">
        <h2 className="px-4 pt-3 pb-1 font-display text-base font-bold">Avisos</h2>
        <div className="max-h-[70vh] overflow-y-auto px-1 pb-2">
          {count === 0 && alerts.soon.length === 0 && <p className="px-3 py-4 text-sm text-text-muted">Sin avisos.</p>}
          <Group title="Fuera de plazo" total={alerts.overdueTotal} items={alerts.overdue} />
          <Group title="Por validar" total={alerts.toValidateTotal} items={alerts.toValidate} />
          <Group title="Vencen pronto" total={alerts.soon.length} items={alerts.soon} />
        </div>
        {alerts.overdueTotal > 0 && (
          <Link
            href="/mantenimiento?tab=vencidas"
            className="block border-t border-border px-4 py-3 text-sm font-semibold text-primary hover:underline"
          >
            Ver todas las fuera de plazo
          </Link>
        )}
      </div>
    </details>
  );
}
