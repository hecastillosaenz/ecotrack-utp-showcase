/** Cabecera común de las pantallas de escritorio: título, una línea que dice para qué sirve y acciones a la derecha. */
export function StaffPageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[28px] leading-tight font-bold">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}
