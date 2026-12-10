"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { action } from "@/lib/action";
import { requireUser, signOut } from "@/lib/auth";
import { clearAttempts, passwordKey, takeAttempt } from "@/lib/auth-attempts";
import { lockMessage } from "@/lib/domain/rate-limit";
import { MAX_UPLOAD_BYTES } from "@/lib/domain/photo";
import { isAvatarKeyFor, nameProblem, newAvatarKey, passwordProblem } from "@/lib/domain/profile";
import { UserError } from "@/lib/errors";
import { deleteObject, getUploadUrl, objectSize } from "@/lib/storage";

/** Borra la foto anterior; si falla no importa: la nueva ya quedó guardada. */
async function dropAvatar(key: string | null | undefined) {
  if (key) await deleteObject(key).catch(() => undefined);
}

async function currentAvatar(userId: string) {
  const [row] = await db.select({ key: users.avatarKey }).from(users).where(eq(users.id, userId));
  return row?.key ?? null;
}

export async function requestAvatarUpload() {
  return action(async () => {
    const user = await requireUser();
    const photoKey = newAvatarKey(user.id);
    return { photoKey, url: await getUploadUrl(photoKey, "image/jpeg") };
  }, "No se pudo subir la foto. Inténtalo de nuevo.");
}

export async function saveAvatar(photoKey: string) {
  return action(async () => {
    const user = await requireUser();
    const key = z.string().parse(photoKey);
    if (!isAvatarKeyFor(key, user.id)) throw new UserError("La foto no es válida.");
    const size = await objectSize(key);
    if (size === null || size > MAX_UPLOAD_BYTES) throw new UserError("La foto no es válida.");
    const previous = await currentAvatar(user.id);
    await db.update(users).set({ avatarKey: key }).where(eq(users.id, user.id));
    await dropAvatar(previous);
  });
}

export async function removeAvatar() {
  return action(async () => {
    const user = await requireUser();
    const previous = await currentAvatar(user.id);
    await db.update(users).set({ avatarKey: null }).where(eq(users.id, user.id));
    await dropAvatar(previous);
  });
}

export async function updateName(name: string) {
  return action(async () => {
    const user = await requireUser();
    const value = z.string().parse(name).trim();
    const problem = nameProblem(value);
    if (problem) throw new UserError(problem);
    await db.update(users).set({ fullName: value }).where(eq(users.id, user.id));
  });
}

export async function changePassword(current: string, next: string, confirm: string) {
  return action(async () => {
    const user = await requireUser();
    const [a, b, c] = [current, next, confirm].map((v) => z.string().max(200).parse(v));
    const problem = passwordProblem(a, b, c);
    if (problem) throw new UserError(problem);
    const key = passwordKey(user.id);
    const locked = await takeAttempt(key);
    if (locked) throw new UserError(lockMessage(locked));
    const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, user.id));
    if (!row || !(await bcrypt.compare(a, row.hash))) throw new UserError("La contraseña actual no es correcta.");
    await clearAttempts(key);
    await db
      .update(users)
      .set({ passwordHash: await bcrypt.hash(b, 10), passwordChangedAt: new Date() })
      .where(eq(users.id, user.id));
    // Todas las sesiones caen, también esta (B-27): una petición con la cookie vieja en vuelo
    // borraría la nueva y el resultado dependería del orden; así es siempre el mismo.
    await signOut({ redirect: false });
  });
}
