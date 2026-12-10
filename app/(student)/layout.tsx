import { Suspense } from "react";
import { AccessNotice } from "@/components/access-notice";
import { StudentNav } from "@/components/bottom-nav";
import { requirePage } from "@/lib/auth";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  await requirePage("student");
  return (
    <div className="mx-auto max-w-lg pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <Suspense>
        <AccessNotice />
      </Suspense>
      {children}
      <StudentNav />
    </div>
  );
}
