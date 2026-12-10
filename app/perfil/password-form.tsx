"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, inputClass } from "@/components/ui/field";
import { passwordProblem } from "@/lib/domain/profile";
import { changePassword } from "./actions";

export function PasswordForm() {
  const router = useRouter();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const [current, next, confirm] = ["current", "next", "confirm"].map((key) => String(data.get(key)));
    const problem = passwordProblem(current, next, confirm);
    if (problem) return setMessage({ ok: false, text: problem });
    setMessage(null);
    startTransition(async () => {
      const result = await changePassword(current, next, confirm);
      if (result.ok) return router.push("/login?aviso=clave");
      setMessage({ ok: false, text: result.error });
    });
  }

  return (
    <Card>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Contraseña</h2>
        <Field label="Contraseña actual" htmlFor="current">
          <input id="current" name="current" type="password" autoComplete="current-password" className={inputClass} />
        </Field>
        <Field label="Nueva contraseña" htmlFor="next">
          <input id="next" name="next" type="password" autoComplete="new-password" className={inputClass} />
        </Field>
        <Field label="Confirmar nueva contraseña" htmlFor="confirm">
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" className={inputClass} />
        </Field>
        {message && (
          <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-primary" : "text-danger"}`}>
            {message.text}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          Cambiar contraseña
        </Button>
      </form>
    </Card>
  );
}
