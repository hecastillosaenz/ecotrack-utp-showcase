import { and, eq } from "drizzle-orm";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { db } from "@/db";
import { incidents } from "@/db/schema";
import { requirePage } from "@/lib/auth";
import { CATEGORY_LABEL } from "@/lib/domain/categories";
import { loadLocations, locationLabel } from "@/lib/queries/locations";
import { cn } from "@/lib/utils";

export default async function SentPage({ params }: PageProps<"/reportar/enviado/[code]">) {
  const user = await requirePage("student");
  const { code } = await params;
  const [incident] = await db
    .select()
    .from(incidents)
    .where(and(eq(incidents.code, code), eq(incidents.reporterId, user.id)));
  if (!incident) notFound();
  const nodes = await loadLocations();

  return (
    <main className="flex flex-col items-center gap-4 p-4 pt-10 text-center">
      <span className="flex size-24 items-center justify-center rounded-full bg-primary-soft text-primary">
        <CircleCheck aria-hidden size={56} />
      </span>
      <h1 className="text-[26px] font-bold">Reporte enviado</h1>
      <p className="rounded-full bg-accent-lime px-5 py-1 font-display text-3xl font-bold text-primary-dark">
        {incident.code}
      </p>
      <Card className="w-full text-left">
        <p className="font-semibold">{CATEGORY_LABEL[incident.category]}</p>
        <p className="text-sm text-text-muted">{locationLabel(nodes, incident.locationId)}</p>
      </Card>
      <Link href="/mis-reportes" className={cn(buttonVariants({ block: true }))}>
        Ver mis reportes
      </Link>
      <Link href="/reportar" className={cn(buttonVariants({ variant: "secondary", block: true }))}>
        Reportar otro
      </Link>
    </main>
  );
}
