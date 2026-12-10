import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { UserError } from "./errors";

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Las acciones no lanzan hacia la interfaz (ARQUITECTURA §10). */
export async function action<T>(
  work: () => Promise<T>,
  fallback = "No se pudo completar la acción. Inténtalo de nuevo.",
): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await work() };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UserError) return { ok: false, error: error.message };
    if (error instanceof ZodError) return { ok: false, error: "Revisa los datos del formulario." };
    console.error(error);
    return { ok: false, error: fallback };
  }
}
