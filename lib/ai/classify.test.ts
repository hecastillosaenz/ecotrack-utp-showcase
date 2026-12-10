import { describe, expect, it, vi } from "vitest";
import { classifyPhoto } from "./classify";

const valid = JSON.stringify({ category: "C2", description: "Bolsas.", needs_review: false, reason: null });
const reply = (output_text: string) => ({
  model: "modelo-x",
  output_text,
  usage: { input_tokens: 10, output_tokens: 5 },
});
const fake = (create: ReturnType<typeof vi.fn>) => ({ responses: { create } }) as never;

describe("classifyPhoto", () => {
  it("devuelve el resultado válido", async () => {
    const out = await classifyPhoto("u", fake(vi.fn().mockResolvedValue(reply(valid))));
    expect(out.result?.category).toBe("C2");
    expect(out.attempts).toBe(1);
  });
  it("reintenta una sola vez ante JSON inválido y suma tokens", async () => {
    const create = vi.fn().mockResolvedValue(reply("no es json"));
    const out = await classifyPhoto("u", fake(create));
    expect(create).toHaveBeenCalledTimes(2);
    expect(out).toMatchObject({ result: null, error: "invalid_json", inputTokens: 20 });
  });
  it("no lanza si el proveedor falla", async () => {
    const out = await classifyPhoto("u", fake(vi.fn().mockRejectedValue(new Error("500"))));
    expect(out.error).toBe("provider_error");
  });
});
