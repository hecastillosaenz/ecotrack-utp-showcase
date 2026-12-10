"use server";

import { z } from "zod";
import { db } from "@/db";
import { productEvents } from "@/db/schema";
import { action } from "./action";
import { requireUser } from "./auth";
import { PRODUCT_EVENTS, type ProductEvent } from "./product-events";

const schema = z.object({ sessionId: z.uuid(), name: z.enum(PRODUCT_EVENTS) });

/** Solo nombre y hora: sin fotos, textos ni ubicaciones (HU-111). */
export async function logProductEvent(sessionId: string, name: ProductEvent) {
  return action(async () => {
    const user = await requireUser();
    const data = schema.parse({ sessionId, name });
    await db.insert(productEvents).values({ ...data, userRole: user.role });
  });
}
