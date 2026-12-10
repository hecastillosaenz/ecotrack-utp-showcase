import { formatDateTime } from "@/lib/domain/format";

export type TimelineItem = {
  id: string;
  title: string;
  date: Date;
  actor: string;
  note?: string | null;
  photoUrl?: string | null;
};

export function Timeline({ items, open }: { items: TimelineItem[]; open: boolean }) {
  return (
    <ol className="flex flex-col">
      {items.map((item, index) => {
        const current = open && index === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
            {index < items.length - 1 && (
              <span aria-hidden className="absolute top-5 -bottom-1 left-[7px] w-px bg-border-strong" />
            )}
            <span
              aria-hidden
              className={`mt-1 size-4 shrink-0 rounded-full ${current ? "border-4 border-p2-strip bg-surface" : "bg-primary"}`}
            />
            <div className="min-w-0">
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-text-muted">
                {formatDateTime(item.date)} · {item.actor}
                {current && " · actual"}
              </p>
              {item.note && <p className="mt-1 text-sm">{item.note}</p>}
              {item.photoUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- URL firmada y temporal
                <img src={item.photoUrl} alt="Foto de cierre" className="mt-2 w-40 rounded-field" />
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
