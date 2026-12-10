"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toCsv } from "@/lib/domain/analytics";

export function ExportButton({ rows }: { rows: Record<string, string | number | boolean | null>[] }) {
  function download() {
    const url = URL.createObjectURL(new Blob(["﻿" + toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ecotrack-incidencias.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <Button variant="secondary" onClick={download} disabled={rows.length === 0}>
      <Download aria-hidden size={18} /> Exportar CSV
    </Button>
  );
}
