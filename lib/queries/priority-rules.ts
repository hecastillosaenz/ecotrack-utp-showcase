import { db } from "@/db";
import { priorityRules } from "@/db/schema";
import { rulesFromRows } from "@/lib/domain/priority";

export async function loadPriorityRules() {
  return rulesFromRows(await db.select().from(priorityRules));
}
