import Image from "next/image";
import { SyntheticBanner } from "@/components/banners";
import { StaffPageHeader } from "@/components/staff-page-header";
import { Card } from "@/components/ui/card";
import { requirePage } from "@/lib/auth";
import { CATEGORY_LABEL, ODS_NUMBERS, categoriesForOds } from "@/lib/domain/categories";
import { durationLabel } from "@/lib/domain/format";
import { odsSummary } from "@/lib/queries/analytics";

const ODS: Record<(typeof ODS_NUMBERS)[number], { name: string; decision: string }> = {
  6: { name: "Agua limpia y saneamiento", decision: "Dónde revisar primero tuberías y sanitarios." },
  11: { name: "Ciudades y comunidades sostenibles", decision: "Qué edificios necesitan mantenimiento de infraestructura." },
  12: { name: "Producción y consumo responsables", decision: "Dónde ajustar puntos y frecuencia de recolección." },
  15: { name: "Vida de ecosistemas terrestres", decision: "Qué áreas verdes requieren atención." },
};

export default async function OdsPage() {
  await requirePage("authority");
  const cards = await Promise.all(
    ODS_NUMBERS.map(async (ods) => ({ ods, ...(await odsSummary(categoriesForOds(ods))) })),
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <StaffPageHeader
        title="Incidencias por ODS"
        description="Cómo cada reporte del campus se relaciona con los Objetivos de Desarrollo Sostenible y qué decisión ayuda a tomar."
      />
      {cards.some((c) => c.has_synthetic) && <SyntheticBanner />}
      <div className="grid gap-3 md:grid-cols-2">
        {cards.map((card) => (
          <Card key={card.ods} className="p-5">
            <div className="flex gap-4">
              <Image
                src={`/landing/ods-${card.ods}.png`}
                alt={`Ícono del ODS ${card.ods}`}
                width={72}
                height={72}
                className="size-[72px] shrink-0 rounded-lg"
              />
              <div>
                <h2 className="text-lg font-semibold">
                  ODS {card.ods} · {ODS[card.ods].name}
                </h2>
                <p className="font-display text-4xl leading-none font-bold">{card.total}</p>
                <p className="mt-1 text-xs text-text-muted">
                  {categoriesForOds(card.ods).map((c) => CATEGORY_LABEL[c]).join(" · ")}
                </p>
              </div>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-xs text-text-muted">Tiempo mediano de resolución</dt>
                <dd className="font-semibold">{durationLabel(card.median_hours)}</dd>
              </div>
              <div>
                <dt className="text-xs text-text-muted">Resueltas en plazo</dt>
                <dd className="font-semibold">
                  {card.on_time} de {card.resolved}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-sm">
              <strong>Decisión que apoya:</strong> {ODS[card.ods].decision}
            </p>
          </Card>
        ))}
      </div>
      <p className="text-xs text-text-muted">Una incidencia puede contar en más de un ODS.</p>
    </div>
  );
}
