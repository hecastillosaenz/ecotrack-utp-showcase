"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { PRIORITIES, PRIORITY_LABEL, type Priority } from "@/lib/domain/priority";
import { cn } from "@/lib/utils";
import { confirmPriority } from "../actions";

export function PriorityForm({
  incidentId,
  suggested,
  confirmed,
}: {
  incidentId: string;
  suggested: Priority | null;
  confirmed: Priority | null;
}) {
  const [value, setValue] = useState<Priority>(confirmed ?? suggested ?? "P3");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const differs = value !== suggested;

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        startTransition(async () => {
          const result = await confirmPriority(incidentId, value, differs ? reason : "");
          if (result.ok) setReason("");
          else setError(result.error);
        });
      }}
    >
      <div role="group" aria-label="Prioridad" className="grid grid-cols-4 gap-2">
        {PRIORITIES.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={value === p}
            aria-label={`${p} ${PRIORITY_LABEL[p]}${p === suggested ? " (sugerida)" : ""}`}
            onClick={() => setValue(p)}
            className={cn(
              "flex min-h-12 flex-col items-center justify-center rounded-field border-2 text-sm font-semibold",
              value === p ? "border-primary bg-primary-soft" : "border-border",
            )}
          >
            {p}
            {p === suggested && <span className="text-[11px] font-medium text-text-muted">Sugerida</span>}
          </button>
        ))}
      </div>
      {differs && (
        <Field label="Motivo del ajuste" htmlFor="priority-reason">
          <input id="priority-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} className={inputClass} />
        </Field>
      )}
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <Button type="submit" variant="secondary" disabled={pending}>
        Confirmar prioridad
      </Button>
    </form>
  );
}
