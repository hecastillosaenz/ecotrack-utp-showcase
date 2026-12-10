"use client";

import { LocateFixed } from "lucide-react";
import { useState } from "react";
import { ancestry, nearestBuilding, type LocationNode } from "@/lib/domain/locations";
import { Button } from "./ui/button";
import { Field, inputClass } from "./ui/field";

const LEVELS = [
  { level: "building", label: "Edificio", empty: "Elige un edificio" },
  { level: "floor", label: "Piso (opcional)", empty: "Elige un piso" },
  { level: "space", label: "Espacio (opcional)", empty: "Elige un espacio" },
] as const;

/** El valor es el id del nodo más específico elegido. */
export function LocationPicker({
  nodes,
  value,
  onChange,
}: {
  nodes: LocationNode[];
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  const [suggested, setSuggested] = useState(false);
  const path = value ? ancestry(nodes, value) : [];
  const hasCoordinates = nodes.some((n) => n.lat !== null);

  function locate() {
    // Las coordenadas solo se usan aquí: no se envían ni se guardan.
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => {
        const building = nearestBuilding(nodes, coords.latitude, coords.longitude);
        if (!building) return;
        onChange(building.id);
        setSuggested(true);
      },
      () => {},
      { timeout: 8000 },
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {hasCoordinates && (
        <Button variant="ghost" onClick={locate} className="self-start">
          <LocateFixed aria-hidden size={18} /> Usar mi ubicación
        </Button>
      )}
      {suggested && <p className="text-xs text-text-muted">Edificio sugerido. Puedes cambiarlo.</p>}
      {LEVELS.map(({ level, label, empty }, depth) => {
        const parent = depth === 0 ? null : (path[depth - 1]?.id ?? undefined);
        const options = parent === undefined ? [] : nodes.filter((n) => n.parentId === parent);
        return (
          <Field key={level} label={label} htmlFor={`location-${level}`}>
            <select
              id={`location-${level}`}
              className={inputClass}
              disabled={options.length === 0}
              value={path[depth]?.id ?? ""}
              onChange={(event) => {
                setSuggested(false);
                onChange(event.target.value || (path[depth - 1]?.id ?? null));
              }}
            >
              <option value="">{empty}</option>
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </Field>
        );
      })}
    </div>
  );
}
