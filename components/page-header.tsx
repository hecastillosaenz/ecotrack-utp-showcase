import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { UserMenu } from "./user-menu";

/** Encabezado del celular: ligero y fijo arriba para que el título y el menú no se pierdan al desplazar. */
export function PageHeader({
  title,
  back,
  children,
}: {
  title: string;
  back?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/95 px-4 pt-3 pb-3 backdrop-blur">
      <div className="flex items-center gap-2">
        {back && (
          <Link href={back} aria-label="Volver" className="-ml-2 flex size-11 items-center justify-center text-primary">
            <ChevronLeft aria-hidden size={24} />
          </Link>
        )}
        <h1 className="min-w-0 flex-1 truncate font-display text-[24px] leading-tight font-bold">{title}</h1>
        <UserMenu />
      </div>
      {children}
    </header>
  );
}
