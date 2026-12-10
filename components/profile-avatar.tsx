import { initials } from "@/lib/domain/format";
import { cn } from "@/lib/utils";

/** Foto de perfil o, si no hay, las iniciales. `className` pone tamaño, color y texto. */
export function ProfileAvatar({ name, url, className }: { name: string; url: string | null; className: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- URL firmada del bucket privado
    return <img src={url} alt="" className={cn("shrink-0 rounded-full object-cover", className)} />;
  }
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-full font-bold", className)}>
      {initials(name)}
    </span>
  );
}
