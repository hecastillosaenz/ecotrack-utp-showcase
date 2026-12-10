"use client";

import { useState, useTransition } from "react";
import { Sheet } from "@/components/sheet";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import type { ActionResult } from "@/lib/action";
import type { Status } from "@/lib/domain/status-labels";
import { canTransition } from "@/lib/domain/transitions";
import { assign, changeStatus, reopenIncident } from "../actions";
import { ResolveSheet } from "./resolve-sheet";

export type Option = { value: string; label: string };
type Open = "assign" | "duplicate" | "cancel" | "reopen" | "resolve" | null;

/** Solo muestra las acciones que el estado actual permite (HU-51). */
export function ActionPanel({
  incidentId,
  status,
  assignees,
  originals,
  likelyOriginal = "",
}: {
  incidentId: string;
  status: Status;
  assignees: Option[];
  originals: Option[];
  likelyOriginal?: string;
}) {
  const [open, setOpen] = useState<Open>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function show(next: Open) {
    setError(null);
    setOpen(next);
  }

  function run(work: () => Promise<ActionResult<unknown>>) {
    setError(null);
    startTransition(async () => {
      const result = await work().catch(() => ({ ok: false as const, error: "Sin conexión. Inténtalo de nuevo." }));
      if (result.ok) setOpen(null);
      else setError(result.error);
    });
  }

  const submit = (work: (data: FormData) => Promise<ActionResult<unknown>>) =>
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      run(() => work(data));
    };

  const alert = error && (
    <p role="alert" className="text-sm font-medium text-danger">
      {error}
    </p>
  );
  const reasonField = (
    <Field label="Motivo" htmlFor="reason">
      <textarea id="reason" name="reason" required maxLength={500} rows={3} className={`${inputClass} py-2`} />
    </Field>
  );

  return (
    <div className="flex flex-col gap-2">
      {status === "received" && (
        <Button block disabled={pending} onClick={() => run(() => changeStatus({ incidentId, toStatus: "validated" }))}>
          Validar
        </Button>
      )}
      {status === "validated" && (
        <Button block onClick={() => show("assign")}>
          Asignar
        </Button>
      )}
      {canTransition(status, "in_progress") && (
        <Button block disabled={pending} onClick={() => run(() => changeStatus({ incidentId, toStatus: "in_progress" }))}>
          Iniciar atención
        </Button>
      )}
      {status === "in_progress" && (
        <Button block onClick={() => show("resolve")}>
          Resolver
        </Button>
      )}
      {status === "resolved" && (
        <Button variant="secondary" block onClick={() => show("reopen")}>
          Reabrir
        </Button>
      )}
      <div className="flex gap-2">
        {canTransition(status, "duplicate") && (
          <Button variant="secondary" className="flex-1" onClick={() => show("duplicate")}>
            Duplicado
          </Button>
        )}
        {canTransition(status, "cancelled") && (
          <Button variant="secondary" className="flex-1" onClick={() => show("cancel")}>
            Cancelar
          </Button>
        )}
      </div>
      {!open && alert}

      {open === "resolve" && <ResolveSheet incidentId={incidentId} onClose={() => show(null)} />}

      {open === "assign" && (
        <Sheet title="Asignar responsable" onClose={() => show(null)}>
          <form
            className="flex flex-col gap-3"
            onSubmit={submit((data) => {
              const [kind, value] = String(data.get("assignee")).split(/:(.*)/);
              return assign(incidentId, kind === "user" ? { userId: value } : { crew: value });
            })}
          >
            <Field label="Responsable" htmlFor="assignee">
              <select id="assignee" name="assignee" required className={inputClass}>
                <option value="">Elige un responsable</option>
                {assignees.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            {alert}
            <Button type="submit" block disabled={pending}>
              Asignar
            </Button>
          </form>
        </Sheet>
      )}

      {(open === "duplicate" || open === "cancel" || open === "reopen") && (
        <Sheet
          title={{ duplicate: "Marcar como duplicado de…", cancel: "Cancelar incidencia", reopen: "Reabrir incidencia" }[open]}
          onClose={() => show(null)}
        >
          <form
            className="flex flex-col gap-3"
            onSubmit={submit((data) => {
              const reason = String(data.get("reason"));
              if (open === "reopen") return reopenIncident(incidentId, reason);
              return changeStatus({
                incidentId,
                toStatus: open === "duplicate" ? "duplicate" : "cancelled",
                note: reason,
                duplicateOf: String(data.get("original") ?? "") || undefined,
              });
            })}
          >
            {open === "duplicate" && (
              <Field label="Incidencia original" htmlFor="original">
                <select id="original" name="original" required defaultValue={likelyOriginal} className={inputClass}>
                  <option value="">Elige la original</option>
                  {originals.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            {reasonField}
            {alert}
            <Button type="submit" block disabled={pending}>
              Confirmar
            </Button>
          </form>
        </Sheet>
      )}
    </div>
  );
}
