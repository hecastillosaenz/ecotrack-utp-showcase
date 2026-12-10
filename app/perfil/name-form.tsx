"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, inputClass } from "@/components/ui/field";
import { nameProblem } from "@/lib/domain/profile";
import { updateName } from "./actions";

export function NameForm({ name }: { name: string }) {
  const router = useRouter();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("name")).trim();
    const problem = nameProblem(value);
    if (problem) return setMessage({ ok: false, text: problem });
    setMessage(null);
    startTransition(async () => {
      const result = await updateName(value);
      setMessage(result.ok ? { ok: true, text: "Nombre guardado." } : { ok: false, text: result.error });
      if (result.ok) router.refresh();
    });
  }

  return (
    <Card>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Nombre</h2>
        <Field label="Nombre completo" htmlFor="name">
          <input id="name" name="name" defaultValue={name} maxLength={80} autoComplete="name" className={inputClass} />
        </Field>
        {message && (
          <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-primary" : "text-danger"}`}>
            {message.text}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          Guardar
        </Button>
      </form>
    </Card>
  );
}
