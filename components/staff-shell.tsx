import { Suspense } from "react";
import type { Alerts } from "@/lib/queries/alerts";
import { AccessNotice } from "./access-notice";
import { Sidebar } from "./sidebar";
import { StaffTopbar } from "./staff-topbar";

export function StaffShell({
  area,
  alerts,
  children,
}: {
  area: "maintenance" | "authority";
  alerts?: Alerts;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <Suspense>
        <Sidebar area={area} />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <StaffTopbar area={area} alerts={alerts} />
        <main className="min-w-0 flex-1 p-4 md:p-8">
          <Suspense>
            <AccessNotice />
          </Suspense>
          {children}
        </main>
      </div>
    </div>
  );
}
