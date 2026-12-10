"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";
import { loginKey, peekLock } from "@/lib/auth-attempts";
import { lockMessage } from "@/lib/domain/rate-limit";

const BAD_CREDENTIALS = "Correo o contraseña incorrectos.";

export async function login(email: string, password: string) {
  const locked = await peekLock(loginKey(String(email)));
  if (locked) return lockMessage(locked);
  try {
    await signIn("credentials", { email, password, redirectTo: "/" });
  } catch (error) {
    if (error instanceof AuthError) return BAD_CREDENTIALS;
    throw error; // la redirección de éxito viaja como excepción
  }
  return null;
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
