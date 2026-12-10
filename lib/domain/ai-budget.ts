export function callCost(
  inputTokens: number,
  outputTokens: number,
  pricePerMtok: { input: number; output: number },
): number {
  return (inputTokens * pricePerMtok.input + outputTokens * pricePerMtok.output) / 1_000_000;
}

/** Umbrales alcanzados (HU-36): 80 avisa, 100 apaga la IA. */
export function reachedThresholds(spend: number, budget: number): (80 | 100)[] {
  return ([80, 100] as const).filter((pct) => spend * 100 >= budget * pct);
}
