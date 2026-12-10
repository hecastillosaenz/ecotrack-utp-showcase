"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { login } from "./actions";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState<{ email?: string; password?: string }>({});
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    const next = {
      email: email ? undefined : "Escribe tu correo.",
      password: password ? undefined : "Escribe tu contraseña.",
    };
    setMissing(next);
    setError(null);
    if (next.email || next.password) return;
    startTransition(async () => setError(await login(email, password)));
  }

  return (
    <>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Correo" htmlFor="email" error={missing.email}>
          <input id="email" name="email" type="email" autoComplete="username" className={inputClass} />
        </Field>
        <Field label="Contraseña" htmlFor="password" error={missing.password}>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            className={inputClass}
          />
        </Field>
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <Button type="submit" disabled={pending} block>
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </>
  );
}
