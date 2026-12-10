import { redirect } from "next/navigation";
import { Landing } from "@/components/landing";
import { auth } from "@/lib/auth";
import { HOME_BY_ROLE } from "@/lib/permissions";

export default async function Home() {
  const session = await auth();
  if (session) redirect(HOME_BY_ROLE[session.user.role]);
  return <Landing />;
}
