import { Notice, SyntheticBanner } from "@/components/banners";
import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, inputClass } from "@/components/ui/field";
import { PRIORITIES } from "@/lib/domain/priority";
import { STATUSES } from "@/lib/domain/status-labels";

// Página de pruebas de diseño (HU-107 y HU-108). No usa datos.
const COLORS = [
  "primary",
  "primary-dark",
  "primary-soft",
  "bg",
  "surface",
  "border",
  "border-strong",
  "text",
  "text-muted",
  "accent-lime",
  "sidebar",
  "synthetic-bg",
  "synthetic-fg",
  "danger",
];

export default function DesignPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-4">
      <h1 className="text-[26px] font-bold">Título de pantalla · Outfit 26/700</h1>
      <h2 className="text-lg font-semibold">Subtítulo · Outfit 18/600</h2>
      <p className="font-display text-4xl font-bold">128</p>
      <p>Texto base · Inter 15/400</p>
      <p className="text-xs font-semibold text-text-muted">Etiqueta · Inter 12/600</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {COLORS.map((name) => (
          <div key={name} className="rounded-field border border-border bg-surface p-2 text-xs">
            <div className="h-10 rounded border border-border" style={{ background: `var(--color-${name})` }} />
            {name}
          </div>
        ))}
      </div>
      <Card className="flex flex-col gap-3">
        <Button>Principal</Button>
        <Button variant="secondary">Secundario</Button>
        <Button disabled>Deshabilitado</Button>
        <Field label="Campo" htmlFor="ok">
          <input id="ok" className={inputClass} />
        </Field>
        <Field label="Campo con error" htmlFor="bad" error="Este campo es obligatorio.">
          <input id="bad" aria-invalid className={inputClass} />
        </Field>
        <Field label="Selector deshabilitado" htmlFor="off">
          <select id="off" disabled className={inputClass}>
            <option>Elige</option>
          </select>
        </Field>
      </Card>
      <div className="flex flex-wrap gap-2">
        {PRIORITIES.map((p) => (
          <PriorityBadge key={p} priority={p} />
        ))}
        {STATUSES.map((s) => (
          <StatusBadge key={s} status={s} />
        ))}
      </div>
      <SyntheticBanner />
      <Notice>Aviso informativo.</Notice>
    </main>
  );
}
