import OpenAI from "openai";
import { CATEGORIES } from "../domain/categories";
import { aiResultSchema, type AiResult } from "./contract";
import { PROMPT_V2 } from "./prompt";

export const AI_MODEL = "gpt-6-luna";

const JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["category", "description", "needs_review", "reason"],
  properties: {
    category: { type: "string", enum: CATEGORIES },
    description: { type: "string" },
    needs_review: { type: "boolean" },
    reason: { type: ["string", "null"] },
  },
};

export type Classification = {
  result: AiResult | null;
  error: string | null;
  modelVersion: string;
  attempts: number;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  raw: unknown;
};

function parse(text: string): AiResult | null {
  try {
    return aiResultSchema.safeParse(JSON.parse(text)).data ?? null;
  } catch {
    return null;
  }
}

/** Nunca lanza: todo fallo vuelve como `error` para registrarlo. Un reintento si el JSON no vale. */
export async function classifyPhoto(
  imageUrl: string,
  client: Pick<OpenAI, "responses"> = new OpenAI({ timeout: 7000, maxRetries: 0 }),
): Promise<Classification> {
  const started = Date.now();
  const out: Classification = {
    result: null,
    error: null,
    modelVersion: AI_MODEL,
    attempts: 0,
    latencyMs: 0,
    inputTokens: 0,
    outputTokens: 0,
    raw: null,
  };
  try {
    while (!out.result && out.attempts < 2) {
      out.attempts++;
      const response = await client.responses.create({
        model: AI_MODEL,
        instructions: PROMPT_V2,
        input: [{ role: "user", content: [{ type: "input_image", image_url: imageUrl, detail: "low" }] }],
        text: { format: { type: "json_schema", name: "incidencia", strict: true, schema: JSON_SCHEMA } },
      });
      out.modelVersion = response.model;
      out.inputTokens += response.usage?.input_tokens ?? 0;
      out.outputTokens += response.usage?.output_tokens ?? 0;
      out.raw = response.output_text;
      out.result = parse(response.output_text);
    }
    if (!out.result) out.error = "invalid_json";
  } catch (error) {
    out.error = "provider_error";
    out.raw = { message: error instanceof Error ? error.message : String(error) };
  }
  out.latencyMs = Date.now() - started;
  return out;
}
