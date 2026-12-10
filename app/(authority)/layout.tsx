import { StaffShell } from "@/components/staff-shell";
import { requirePage } from "@/lib/auth";

export default async function AuthorityLayout({ children }: { children: React.ReactNode }) {
  await requirePage("authority");
  return (
    <StaffShell area="authority">
      {children}
    </StaffShell>
  );
}
