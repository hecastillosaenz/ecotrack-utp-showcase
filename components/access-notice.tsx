"use client";

import { useSearchParams } from "next/navigation";
import { Notice } from "./banners";

export function AccessNotice() {
  if (useSearchParams().get("aviso") !== "acceso") return null;
  return (
    <div className="p-3">
      <Notice>No tienes acceso a esta sección.</Notice>
    </div>
  );
}
