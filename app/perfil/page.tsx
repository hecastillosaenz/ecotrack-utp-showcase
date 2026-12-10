import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/domain/profile";
import { HOME_BY_ROLE } from "@/lib/permissions";
import { loadProfile } from "@/lib/queries/profile";
import { AvatarForm } from "./avatar-form";
import { NameForm } from "./name-form";
import { PasswordForm } from "./password-form";

export default async function ProfilePage() {
  const user = (await auth())?.user;
  const profile = user && (await loadProfile(user.id));
  if (!user || !profile) redirect("/login");

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4 pb-12 md:p-8">
      <Link href={HOME_BY_ROLE[user.role]} className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-primary">
        <ChevronLeft aria-hidden size={18} /> Volver
      </Link>
      <h1 className="text-[28px] font-bold">Mi perfil</h1>
      <AvatarForm name={profile.name} url={profile.avatarUrl} email={profile.email} role={ROLE_LABEL[profile.role]} />
      <NameForm name={profile.name} />
      <PasswordForm />
    </main>
  );
}
