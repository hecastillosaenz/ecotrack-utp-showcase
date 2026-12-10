import { Check } from "lucide-react";
import { PROGRESS_STEPS, progressStep, STATUS_LABEL, type Status } from "@/lib/domain/status-labels";
import { cn } from "@/lib/utils";

/** Línea de progreso del estado para el estudiante; el color nunca va solo: cada paso lleva su texto. */
export function StatusProgress({ status }: { status: Status }) {
  const current = progressStep(status);
  if (current === null) return null;
  return (
    <ol aria-label="Progreso del reporte" className="flex">
      {PROGRESS_STEPS.map((step, index) => {
        const done = index < current || status === "resolved";
        const here = index === current && status !== "resolved";
        return (
          <li
            key={step}
            aria-current={here ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center gap-1.5 text-center"
          >
            {index > 0 && (
              <span
                aria-hidden
                className={cn("absolute top-3 right-1/2 h-0.5 w-full", index <= current ? "bg-primary" : "bg-border-strong")}
              />
            )}
            <span
              aria-hidden
              className={cn(
                "relative flex size-6 items-center justify-center rounded-full border-2 text-white",
                done && "border-primary bg-primary",
                here && "border-primary bg-surface ring-4 ring-primary-soft",
                !done && !here && "border-border-strong bg-surface",
              )}
            >
              {done && <Check size={14} strokeWidth={3} />}
              {here && <span className="size-2 rounded-full bg-primary" />}
            </span>
            <span className={cn("text-[11px] leading-tight", here ? "font-bold text-text" : "text-text-muted")}>
              {STATUS_LABEL[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
