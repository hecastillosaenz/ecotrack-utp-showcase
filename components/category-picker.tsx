"use client";

import { CATEGORIES, CATEGORY_LABEL, type Category } from "@/lib/domain/categories";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "./category-icon";

export function CategoryPicker({
  value,
  onChange,
}: {
  value: Category;
  onChange: (category: Category) => void;
}) {
  return (
    <div role="group" aria-label="Categoría" className="grid grid-cols-2 gap-2">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={value === category}
          onClick={() => onChange(category)}
          className={cn(
            "flex min-h-14 items-center gap-2 rounded-field border-2 px-3 text-left text-sm font-semibold",
            value === category ? "border-primary bg-primary-soft" : "border-border bg-surface",
          )}
        >
          <CategoryIcon category={category} />
          {CATEGORY_LABEL[category]}
        </button>
      ))}
    </div>
  );
}
