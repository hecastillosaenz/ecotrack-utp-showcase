import { sql } from "drizzle-orm";
import { db } from "@/db";
import { aiAlerts, aiPredictions, aiUsage, appConfig } from "@/db/schema";
import { callCost, reachedThresholds } from "@/lib/domain/ai-budget";
import { getConfig } from "@/lib/queries/config";
import { AI_MODEL, type Classification } from "./classify";
import { PROMPT_VERSION } from "./prompt";

/** Cuenta la solicitud en la hora actual y dice si todavía cabe (upsert atómico). */
export async function takeRateSlot(userId: string): Promise<boolean> {
  const limit = await getConfig("ai_rate_limit_per_hour", 10);
  const [{ count }] = await db
    .insert(aiUsage)
    .values({ userId, windowStart: sql`date_trunc('hour', now())`, count: 1 })
    .onConflictDoUpdate({
      target: [aiUsage.userId, aiUsage.windowStart],
      set: { count: sql`${aiUsage.count} + 1` },
    })
    .returning({ count: aiUsage.count });
  return count <= limit;
}

async function checkBudget() {
  const budget = await getConfig("ai_budget_usd", 5);
  const [row] = await db.execute<{ total_usd: number }>(sql`select total_usd from ai_spend`);
  for (const pct of reachedThresholds(row.total_usd, budget)) {
    await db
      .insert(aiAlerts)
      .values({ thresholdPct: pct, spendUsd: row.total_usd, budgetUsd: budget })
      .onConflictDoNothing();
    if (pct === 100) {
      await db.update(appConfig).set({ value: false }).where(sql`${appConfig.key} = 'ai_enabled'`);
    }
  }
}

/** Una fila por llamada, también si falla (HU-29). */
export async function recordPrediction(incidentId: string, call: Classification) {
  const price = {
    input: await getConfig("ai_price_input_per_mtok_usd", 0),
    output: await getConfig("ai_price_output_per_mtok_usd", 0),
  };
  await db.insert(aiPredictions).values({
    incidentId,
    model: AI_MODEL,
    modelVersion: `${call.modelVersion} · ${PROMPT_VERSION}`,
    category: call.result?.category,
    description: call.result?.description,
    needsReview: call.result?.needs_review,
    reason: call.result?.reason ?? call.error,
    latencyMs: call.latencyMs,
    inputTokens: call.inputTokens,
    outputTokens: call.outputTokens,
    costUsd: callCost(call.inputTokens, call.outputTokens, price),
    raw: { output: call.raw, error: call.error, attempts: call.attempts },
  });
  await checkBudget();
}
