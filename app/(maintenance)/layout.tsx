import { StaffShell } from "@/components/staff-shell";
import { requirePage } from "@/lib/auth";
import { loadAlerts } from "@/lib/queries/alerts";

export default async function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  await requirePage("maintenance");
  const alerts = await loadAlerts();
  return (
    <StaffShell area="maintenance" alerts={alerts}>
      {children}
    </StaffShell>
  );
}
