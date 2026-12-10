"use client";

import { useCallback, useRef, useState } from "react";
import { aiResultSchema, type AiResult } from "@/lib/ai/contract";

const TIMEOUT_MS = 8000;

export type AiState =
  | { phase: "idle" | "analyzing" | "failed" }
  | { phase: "done"; result: AiResult };

/** Pide la sugerencia sin bloquear el formulario (HU-30 y HU-32). */
export function useAiSuggestion(enabled: boolean, onResult: (result: AiResult) => void) {
  const [state, setState] = useState<AiState>({ phase: "idle" });
  const latest = useRef<string | null>(null);

  const analyze = useCallback(
    async (incidentId: string, photoKey: string) => {
      if (!enabled) return;
      latest.current = photoKey;
      setState({ phase: "analyzing" });
      let result: AiResult | null = null;
      try {
        const response = await fetch("/api/ai/classify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ incidentId, photoKey }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (response.ok) result = aiResultSchema.safeParse(await response.json()).data ?? null;
      } catch {
        // Tiempo agotado o sin red: modo manual.
      }
      if (latest.current !== photoKey) return; // la foto cambió
      setState(result ? { phase: "done", result } : { phase: "failed" });
      if (result) onResult(result);
    },
    [enabled, onResult],
  );

  return { state, analyze };
}
