"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const LINKS = [
  ["#proposito", "Propósito"],
  ["#tecnologia", "Tecnología"],
  ["#como-trabajamos", "Cómo trabajamos"],
  ["#ods", "ODS"],
  ["#entregables", "Entregables"],
] as const;

/** Menú de secciones para móvil y tablet (el de escritorio vive en la barra). */
export function LandingMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={ref} className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        aria-controls="landing-menu"
        onClick={() => setOpen(!open)}
        className="flex size-11 items-center justify-center rounded-full border border-border-strong hover:bg-primary-soft"
      >
        {open ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}
      </button>
      {open && (
        <ul
          id="landing-menu"
          className="absolute inset-x-0 top-full border-b border-border bg-surface px-4 py-2 shadow-lg md:px-8"
        >
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <a
                href={href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center border-b border-border text-base font-semibold last:border-b-0 hover:text-primary"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
