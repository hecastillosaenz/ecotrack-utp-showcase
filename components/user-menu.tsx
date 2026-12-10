import { ChevronDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/(auth)/login/actions";
import { auth } from "@/lib/auth";
import { loadProfile } from "@/lib/queries/profile";
import { ProfileAvatar } from "./profile-avatar";

export async function UserMenu({ align = "end", staff = false }: { align?: "start" | "end"; staff?: boolean }) {
  const session = await auth();
  const profile = session ? await loadProfile(session.user.id) : null;
  const name = profile?.name ?? session?.user.name ?? "";
  const avatar = profile?.avatarUrl ?? null;

  return (
    <details className="relative text-text">
      {staff ? (
        <summary
          aria-label="Menú de usuario"
          className="flex min-h-11 list-none items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-primary-soft"
        >
          <ProfileAvatar name={name} url={avatar} className="size-9 bg-primary text-[13px] text-white" />
          <span className="hidden text-sm font-semibold lg:inline">{name}</span>
          <ChevronDown aria-hidden size={16} className="text-text-muted" />
        </summary>
      ) : (
        <summary aria-label="Menú de usuario" className="flex size-11 list-none items-center justify-center rounded-full">
          <ProfileAvatar name={name} url={avatar} className="size-11 bg-primary-soft text-sm text-primary" />
        </summary>
      )}
      <div
        className={`absolute top-12 z-20 w-60 rounded-field border border-border bg-surface p-2 shadow-lg ${align === "start" ? "left-0" : "right-0"}`}
      >
        <p className="px-2 pt-1 text-sm font-semibold">{name}</p>
        {profile && <p className="truncate px-2 pb-1 text-xs text-text-muted">{profile.email}</p>}
        <Link
          href="/perfil"
          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-sm font-semibold hover:bg-primary-soft"
        >
          <UserRound aria-hidden size={18} /> Mi perfil
        </Link>
        <form action={logout}>
          <button className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-sm font-semibold hover:bg-primary-soft">
            <LogOut aria-hidden size={18} /> Cerrar sesión
          </button>
        </form>
      </div>
    </details>
  );
}
