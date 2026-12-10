import { z } from "zod";
import { CATEGORIES } from "../domain/categories";

export const aiResultSchema = z.object({
  category: z.enum(CATEGORIES),
  description: z.string().max(280),
  needs_review: z.boolean(),
  reason: z.string().nullable(),
});

export type AiResult = z.infer<typeof aiResultSchema>;
