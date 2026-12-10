import { BrickWall, CircleHelp, Droplet, Droplets, Toilet, Trash2, Trees } from "lucide-react";
import type { Category } from "@/lib/domain/categories";

const ICONS = { C1: Droplet, C2: Trash2, C3: Droplets, C4: Trees, C5: Toilet, C6: CircleHelp, C7: BrickWall };

export function CategoryIcon({ category, size = 20 }: { category: Category; size?: number }) {
  const Icon = ICONS[category];
  return <Icon aria-hidden size={size} />;
}
