import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cache } from "react";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { clearAttempts, loginKey, takeAttempt } from "./auth-attempts";
import { AccessError } from "./errors";
import { HOME_BY_ROLE, type Role } from "./permissions";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: Role } & DefaultSession["user"];
  }
  interface User {
    role?: Role;
  }
}

const credentials = z.object({ email: z.string().min(3), password: z.string().min(1) });

async function findUser(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
  return user;
}

/** Una sesión emitida antes del último cambio de contraseña (o de una cuenta borrada) ya no vale. */
const isStale = cache(async (userId: string, issuedAt: number | undefined) => {
  const [row] = await db.select({ changedAt: users.passwordChangedAt }).from(users).where(eq(users.id, userId));
  if (!row) return true;
  return !!row.changedAt && Math.floor(row.changedAt.getTime() / 1000) > (issuedAt ?? 0);
});

const toSessionUser = (user: typeof users.$inferSelect) => ({
  id: user.id,
  email: user.email,
  name: user.fullName,
  role: user.role,
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  // Vence por inactividad: cada visita renueva la hora; cerrar la ventana y volver horas
  // después pide iniciar sesión de nuevo.
  session: { strategy: "jwt", maxAge: 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      async authorize(input) {
        // Aquí solo se exige texto: el dominio lo garantiza la base (users_email_domain_check).
        const parsed = credentials.safeParse(input);
        if (!parsed.success) return null;
        const key = loginKey(parsed.data.email);
        if (await takeAttempt(key)) return null; // bloqueado (B-27): vale para cualquier ruta de entrada
        const user = await findUser(parsed.data.email);
        if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return null;
        await clearAttempts(key);
        return toSessionUser(user);
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        return token;
      }
      if (token.id && (await isStale(token.id as string, token.iat))) return null;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as Role;
      return session;
    },
  },
});

/** Primera línea de toda acción de servidor y ruta /api (HU-06). */
export async function requireUser(...roles: Role[]) {
  const user = (await auth())?.user;
  if (!user || (roles.length && !roles.includes(user.role))) throw new AccessError();
  return user;
}

/** Igual que requireUser, pero en páginas redirige en vez de lanzar. */
export async function requirePage(role: Role) {
  const user = (await auth())?.user;
  if (!user) redirect("/login");
  if (user.role !== role) redirect(`${HOME_BY_ROLE[user.role]}?aviso=acceso`);
  return user;
}
