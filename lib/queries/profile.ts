import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { viewUrlOrNull } from "@/lib/storage";

/** Datos del perfil leídos de la base: el nombre y la foto cambian sin cerrar sesión. */
export async function loadProfile(userId: string) {
  const [user] = await db
    .select({ name: users.fullName, email: users.email, role: users.role, avatarKey: users.avatarKey })
    .from(users)
    .where(eq(users.id, userId));
  if (!user) return null;
  return { name: user.name, email: user.email, role: user.role, avatarUrl: await viewUrlOrNull(user.avatarKey) };
}

export type Profile = NonNullable<Awaited<ReturnType<typeof loadProfile>>>;
