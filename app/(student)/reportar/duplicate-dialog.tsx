"use client";

import { useEffect, useRef } from "react";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { ageLabel } from "@/lib/domain/format";
import type { Status } from "@/lib/domain/status-labels";

export type Duplicate = { code: string; status: Status; createdAt: Date; ownId: string | null };

export function DuplicateDialog({
  match,
  onSame,
  onDifferent,
}: {
  match: Duplicate;
  onSame: () => void;
  onDifferent: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="duplicate-title"
      className="m-auto w-[min(90vw,24rem)] rounded-card p-5 backdrop:bg-black/50"
    >
      <h2 id="duplicate-title" className="text-lg font-semibold">
        Ya hay un reporte parecido en este lugar. ¿Es el mismo problema?
      </h2>
      <div className="my-4 flex items-center justify-between rounded-field border border-border p-3">
        <span className="text-sm font-semibold">
          {match.code} · {ageLabel(match.createdAt)}
        </span>
        <StatusBadge status={match.status} />
      </div>
      <div className="flex flex-col gap-2">
        <Button onClick={onSame} block>
          Es el mismo
        </Button>
        <Button variant="secondary" onClick={onDifferent} block>
          Es otro problema
        </Button>
      </div>
    </dialog>
  );
}
