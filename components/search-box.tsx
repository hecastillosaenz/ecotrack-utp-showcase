"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";

/** Búsqueda global de mantenimiento: lleva a la bandeja filtrada por código o lugar. */
export function SearchBox() {
  const current = useSearchParams().get("q") ?? "";
  return (
    <form action="/mantenimiento" role="search" className="relative w-full max-w-xl">
      <label htmlFor="global-search" className="sr-only">
        Buscar por código o lugar
      </label>
      <Search aria-hidden size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted" />
      <input
        key={current}
        id="global-search"
        name="q"
        type="search"
        maxLength={60}
        defaultValue={current}
        placeholder="Buscar por código o lugar…"
        className="min-h-11 w-full rounded-full border border-border bg-bg pr-4 pl-10 text-sm focus:bg-surface"
      />
    </form>
  );
}
