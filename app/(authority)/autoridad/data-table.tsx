import { ChevronRight } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { buildingTable, type Counts } from "@/lib/domain/analytics";
import { CATEGORY_LABEL } from "@/lib/domain/categories";

const share = ({ onTime, resolved }: Counts) => Math.round((onTime / resolved) * 100);

/** "n de m" con barra de cumplimiento; sin resueltas no hay nada que medir. */
function OnTime({ counts }: { counts: Counts }) {
  if (!counts.resolved) return <span className="text-text-muted">—</span>;
  return (
    <span className="flex items-center justify-end gap-3">
      <span aria-hidden className="h-1.5 w-24 overflow-hidden rounded-full bg-primary-soft">
        <span className="block h-full rounded-full bg-primary" style={{ width: `${share(counts)}%` }} />
      </span>
      <span className="w-12 font-semibold">{share(counts)} %</span>
      <span className="w-14 text-xs text-text-muted">
        {counts.onTime} de {counts.resolved}
      </span>
    </span>
  );
}

export function DataTable({ rows }: { rows: Parameters<typeof buildingTable>[0] }) {
  const { buildings, total } = buildingTable(rows);
  const cell = "px-4 text-right tabular-nums";
  return (
    <details className="group overflow-hidden rounded-card border border-border bg-surface shadow-card xl:col-span-2">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden size={20} className="transition-transform group-open:rotate-90" />
        Ver los datos en tabla
      </summary>
      <div className="overflow-x-auto border-t border-border">
        <table className="w-full text-left text-sm">
          <thead className="text-xs tracking-wide text-text-muted uppercase">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">
                Edificio y categoría
              </th>
              <th scope="col" className={`${cell} w-36 font-semibold`}>
                Incidencias
              </th>
              <th scope="col" className={`${cell} w-36 font-semibold`}>
                Resueltas
              </th>
              <th scope="col" className={`${cell} w-72 font-semibold`}>
                En plazo
              </th>
            </tr>
          </thead>
          {buildings.map((building) => (
            <tbody key={building.name}>
              <tr className="border-t border-border bg-bg font-semibold">
                <th scope="rowgroup" className="px-5 py-3">
                  {building.name}
                </th>
                <td className={cell}>{building.total}</td>
                <td className={cell}>{building.resolved}</td>
                <td className={cell}>
                  <OnTime counts={building} />
                </td>
              </tr>
              {building.categories.map((row) => (
                <tr key={row.category} className="border-t border-border/60 hover:bg-primary-soft/50">
                  <th scope="row" className="py-2 pr-4 pl-9 font-normal">
                    <span className="flex items-center gap-2.5">
                      <span className="text-text-muted">
                        <CategoryIcon category={row.category} size={16} />
                      </span>
                      {CATEGORY_LABEL[row.category]}
                    </span>
                  </th>
                  <td className={cell}>{row.total}</td>
                  <td className={cell}>{row.resolved}</td>
                  <td className={`${cell} text-text-muted`}>{row.resolved ? `${row.onTime} de ${row.resolved}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          ))}
          <tfoot>
            <tr className="border-t-2 border-text font-bold">
              <th scope="row" className="px-5 py-4">
                Total
              </th>
              <td className={cell}>{total.total}</td>
              <td className={cell}>{total.resolved}</td>
              <td className={cell}>
                <OnTime counts={total} />
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </details>
  );
}
