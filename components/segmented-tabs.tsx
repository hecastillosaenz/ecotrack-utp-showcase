import Link from "next/link";
import { cn } from "@/lib/utils";

type Tab = { href: string; label: string; count?: number; active: boolean };

export function SegmentedTabs({ tabs }: { tabs: Tab[] }) {
  return (
    <div role="tablist" className="flex rounded-full bg-bg p-1">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          role="tab"
          aria-selected={tab.active}
          href={tab.href}
          className={cn(
            "flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-[13px] font-semibold",
            tab.active ? "bg-surface text-primary shadow-card" : "text-text-muted",
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={cn(
                "min-w-5 rounded-full px-1.5 text-[11px] leading-5",
                tab.active ? "bg-primary text-white" : "bg-border text-text-muted",
              )}
            >
              {tab.count}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}
