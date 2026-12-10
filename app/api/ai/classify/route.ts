import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { incidents } from "@/db/schema";
import { classifyPhoto } from "@/lib/ai/classify";
import { recordPrediction, takeRateSlot } from "@/lib/ai/record";
import { requireUser } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, isPhotoKeyFor } from "@/lib/domain/photo";
import { AccessError } from "@/lib/errors";
import { getConfig } from "@/lib/queries/config";
import { getViewUrl, objectSize } from "@/lib/storage";

const bodySchema = z.object({ incidentId: z.uuid(), photoKey: z.string() });

const fail = (error: string, status: number) => Response.json({ error }, { status });

// Caché de 30 s del interruptor (HU-34).
let flag: { value: boolean; until: number } | null = null;
async function aiEnabled() {
  if (!flag || flag.until < Date.now()) {
    flag = { value: await getConfig("ai_enabled", false), until: Date.now() + 30_000 };
  }
  return flag.value;
}

export async function POST(request: Request) {
  try {
    const user = await requireUser("student");
    const body = bodySchema.safeParse(await request.json().catch(() => null));
    if (!body.success || !isPhotoKeyFor(body.data.photoKey, body.data.incidentId)) {
      return fail("invalid_request", 400);
    }
    const { incidentId, photoKey } = body.data;
    const [existing] = await db.select().from(incidents).where(eq(incidents.id, incidentId));
    if (existing && existing.reporterId !== user.id) throw new AccessError();

    if (!(await aiEnabled()) || !process.env.OPENAI_API_KEY) return fail("ai_unavailable", 503);
    const size = await objectSize(photoKey);
    if (size === null) return fail("invalid_request", 400);
    if (size > MAX_UPLOAD_BYTES) return fail("image_too_large", 413);
    if (!(await takeRateSlot(user.id))) return fail("rate_limited", 429);

    const call = await classifyPhoto(await getViewUrl(photoKey));
    await recordPrediction(incidentId, call);
    return call.result ? Response.json(call.result) : fail("ai_unavailable", 502);
  } catch (error) {
    if (error instanceof AccessError) return fail("forbidden", 403);
    console.error(error);
    return fail("ai_unavailable", 503);
  }
}
