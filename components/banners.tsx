import { FlaskConical, Info } from "lucide-react";

const banner =
  "flex items-center gap-2 rounded-field bg-synthetic-bg px-3 py-2 text-[13px] font-semibold text-synthetic-fg";

/** Discreto pero siempre visible y sin botón de cierre: solo aparece donde hay datos de ejemplo. */
export function SyntheticBanner() {
  return (
    <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-synthetic-bg px-3 py-1 text-xs font-semibold text-synthetic-fg">
      <FlaskConical aria-hidden size={14} /> Incluye datos de ejemplo (sintéticos)
    </p>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className={banner}>
      <Info aria-hidden size={18} /> {children}
    </p>
  );
}
