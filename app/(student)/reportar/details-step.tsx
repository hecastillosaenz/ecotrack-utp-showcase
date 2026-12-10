"use client";

import { Sparkles, TriangleAlert } from "lucide-react";
import { Notice } from "@/components/banners";
import { CategoryPicker } from "@/components/category-picker";
import { LocationPicker } from "@/components/location-picker";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import type { Category } from "@/lib/domain/categories";
import type { LocationNode } from "@/lib/domain/locations";
import type { Shot } from "./photo-step";
import type { AiState } from "./use-ai-suggestion";

export type ReportForm = {
  category: Category;
  confirmed: boolean;
  description: string;
  descriptionTouched: boolean;
  locationId: string | null;
  hasRisk: boolean;
};

function AiStatus({ ai }: { ai: AiState }) {
  if (ai.phase === "analyzing") {
    return (
      <p role="status" className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Sparkles aria-hidden size={18} className="animate-pulse" /> Analizando tu foto…
      </p>
    );
  }
  if (ai.phase === "failed") return <Notice>No pudimos sugerir una categoría. Elígela tú.</Notice>;
  if (ai.phase !== "done") return null;
  if (ai.result.needs_review) {
    return (
      <Notice>No vemos un problema claro en la foto. Si lo hay, elige la categoría; si no, no envíes el reporte.</Notice>
    );
  }
  return (
    <p className="inline-flex items-center gap-1 self-start rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-dark">
      <Sparkles aria-hidden size={14} /> Sugerido por IA
    </p>
  );
}

/** C3: categoría, descripción, ubicación y riesgo. */
export function DetailsStep({
  form,
  update,
  ai,
  shot,
  nodes,
  sending,
  error,
  onChangePhoto,
  onSubmit,
}: {
  form: ReportForm;
  update: (patch: Partial<ReportForm>) => void;
  ai: AiState;
  shot: Shot;
  nodes: LocationNode[];
  sending: boolean;
  error: string | null;
  onChangePhoto: () => void;
  onSubmit: () => void;
}) {
  const missing = [!form.confirmed && "la categoría", !form.locationId && "el edificio"].filter(Boolean);

  return (
    <form
      className="flex flex-col gap-5 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <p className="text-[13px] font-semibold text-text-muted">Paso 2 de 2</p>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local */}
        <img src={shot.previewUrl} alt="Tu foto" className="size-20 rounded-field object-cover" />
        <Button variant="ghost" onClick={onChangePhoto}>
          Cambiar
        </Button>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">¿Qué problema es?</h2>
        <AiStatus ai={ai} />
        <CategoryPicker value={form.category} onChange={(category) => update({ category, confirmed: true })} />
        {!form.confirmed && (
          <Button variant="secondary" onClick={() => update({ confirmed: true })}>
            Confirmar categoría
          </Button>
        )}
      </section>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-[13px] font-semibold">
          Descripción (opcional)
        </label>
        <textarea
          id="description"
          rows={3}
          maxLength={280}
          className={`${inputClass} py-2`}
          value={form.description}
          onChange={(e) => update({ description: e.target.value, descriptionTouched: true })}
        />
        <p className="text-right text-xs text-text-muted">{form.description.length}/280</p>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">¿Dónde está?</h2>
        <LocationPicker nodes={nodes} value={form.locationId} onChange={(locationId) => update({ locationId })} />
      </section>

      <label className="flex min-h-12 items-center gap-3 rounded-field border border-border-strong bg-surface px-3 font-semibold">
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={form.hasRisk}
          onChange={(e) => update({ hasRisk: e.target.checked })}
        />
        <TriangleAlert aria-hidden size={20} className="text-danger" />
        Hay riesgo para las personas
      </label>

      {/* El envío queda siempre al alcance del pulgar, encima de la barra inferior. */}
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] -mx-4 flex flex-col gap-2 border-t border-border bg-bg px-4 py-3">
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        {missing.length > 0 && <p className="text-xs text-text-muted">Falta elegir {missing.join(" y ")}.</p>}
        <Button type="submit" disabled={missing.length > 0 || sending} block>
          {sending ? "Enviando…" : error ? "Reintentar" : "Enviar reporte"}
        </Button>
      </div>
    </form>
  );
}
