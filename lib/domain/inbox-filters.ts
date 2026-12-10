import { z } from "zod";
import { CATEGORIES } from "./categories";
import { PRIORITIES } from "./priority";
import { STATUSES } from "./status-labels";

// Un valor inválido en la URL se ignora en vez de romper la página.
const optional = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined);

export const PAGE_SIZE = 48;

export const inboxParams = z.object({
  tab: optional(z.enum(["validar", "asignadas", "atencion", "vencidas"])),
  q: optional(z.string().trim().max(60)).transform((value) => value || undefined),
  vista: optional(z.enum(["tarjetas", "tabla"])),
  filtros: optional(z.literal("1")),
  status: optional(z.enum(STATUSES)),
  category: optional(z.enum(CATEGORIES)),
  building: optional(z.uuid()),
  priority: optional(z.enum(PRIORITIES)),
  ver: optional(z.coerce.number().int().min(PAGE_SIZE)),
});
// `ver` queda fuera: así cada pestaña y filtro vuelve a la primera tanda.
export type InboxParams = Omit<z.infer<typeof inboxParams>, "ver">;

export function hrefWith(base: string, params: Record<string, string | undefined>): string {
  const query = new URLSearchParams(
    Object.entries(params).filter((entry): entry is [string, string] => !!entry[1]),
  ).toString();
  return query ? `${base}?${query}` : base;
}
