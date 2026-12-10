import Link from "next/link";
import { CATEGORY_LABEL } from "@/lib/domain/categories";
import { ageLabel } from "@/lib/domain/format";
import type { WorkItem } from "@/components/work-card";

function Section({
  count,
  color,
  title,
  hint,
  children,
}: {
  count: number;
  color: string;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-card border border-border bg-surface p-4 shadow-card">
      <div className="flex items-center gap-3">
        <span
          className="flex size-11 items-center justify-center rounded-lg font-display text-xl font-bold text-white"
          style={{ background: color }}
        >
          {count}
        </span>
        <div>
          <h2 className="text-[15px] leading-tight font-semibold">{title}</h2>
          <p className="text-xs text-text-muted">{hint}</p>
        </div>
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

const row = "flex items-center justify-between gap-3 border-t border-border py-2.5 first:border-t-0";

/** Lo que mantenimiento debe hacer ya: validar lo recibido y vigilar lo que vence pronto. */
export function ActionsPanel({
  toValidate,
  validateCount,
  upcoming,
}: {
  toValidate: WorkItem[];
  validateCount: number;
  upcoming: WorkItem[];
}) {
  return (
    <aside aria-label="Acciones y vencimientos" className="flex flex-col gap-4 xl:sticky xl:top-24 xl:self-start">
      <Section count={validateCount} color="var(--color-p2-strip)" title="Acciones pendientes" hint="Validar lo recibido">
        {toValidate.length === 0 ? (
          <p className="text-sm text-text-muted">Nada por validar.</p>
        ) : (
          <ul>
            {toValidate.map((item) => (
              <li key={item.id} className={row}>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">
                    {item.code} · {CATEGORY_LABEL[item.category]}
                  </p>
                  <p className="truncate text-xs text-text-muted">
                    {item.place} · {ageLabel(item.createdAt)}
                  </p>
                </div>
                <Link
                  href={`/mantenimiento/${item.id}`}
                  className="flex min-h-9 shrink-0 items-center rounded-full border border-border-strong px-3 text-[13px] font-semibold hover:bg-primary-soft"
                >
                  Validar
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section count={upcoming.length} color="var(--color-st-validated-fg)" title="Próximos vencimientos" hint="Lo que vence antes">
        {upcoming.length === 0 ? (
          <p className="text-sm text-text-muted">Sin vencimientos próximos.</p>
        ) : (
          <ul>
            {upcoming.map((item) => (
              <li key={item.id} className={row}>
                <Link href={`/mantenimiento/${item.id}`} className="min-w-0 hover:underline">
                  <p className="text-sm font-semibold">
                    {item.code} · {CATEGORY_LABEL[item.category]}
                  </p>
                  <p className="truncate text-xs text-text-muted">{item.place}</p>
                </Link>
                <span className="shrink-0 text-xs font-semibold">{item.due}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </aside>
  );
}
