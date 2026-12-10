"use client";

import { Camera, ClipboardList } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const item = "flex h-16 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold";
const bar =
  "fixed inset-x-0 bottom-0 z-10 mx-auto flex max-w-3xl rounded-t-3xl border-t border-border bg-surface px-4 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgb(0_0_0/0.05)]";

export function StudentNav() {
  const path = usePathname();
  return (
    <nav aria-label="Principal" className={bar}>
      <Link href="/reportar" aria-current={path === "/reportar" ? "page" : undefined} className={cn(item, "text-primary")}>
        <span className="flex size-11 items-center justify-center rounded-full bg-primary text-white">
          <Camera aria-hidden size={22} />
        </span>
        Reportar
      </Link>
      <Link
        href="/mis-reportes"
        aria-current={path.startsWith("/mis-reportes") ? "page" : undefined}
        className={cn(item, path.startsWith("/mis-reportes") ? "text-primary" : "text-text-muted")}
      >
        <ClipboardList aria-hidden size={22} />
        Mis reportes
      </Link>
    </nav>
  );
}
