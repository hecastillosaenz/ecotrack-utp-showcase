import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function Photo({ url, alt, className }: { url: string | null; alt: string; className?: string }) {
  if (!url) {
    return (
      <div className={cn("flex items-center justify-center bg-border text-text-muted", className)}>
        <ImageOff aria-label="Foto no disponible" size={20} />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- URL firmada y temporal
  return <img src={url} alt={alt} className={cn("object-cover", className)} />;
}
