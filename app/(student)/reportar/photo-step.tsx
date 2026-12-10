"use client";

import { Camera, Images, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { photoProblem } from "@/lib/domain/photo";
import { compressImage } from "@/lib/photo-client";

export type Shot = { blob: Blob; previewUrl: string };

function FileButton({
  capture,
  onFile,
  className,
  children,
}: {
  capture?: boolean;
  onFile: (file: File) => void;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`cursor-pointer focus-within:outline-2 focus-within:outline-white ${className}`}>
      {children}
      <input
        type="file"
        accept="image/*"
        capture={capture ? "environment" : undefined}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

/** C2: tomar o adjuntar la foto, revisarla y confirmarla. */
export function PhotoStep({
  shot,
  onShot,
  onUse,
  uploading,
  error,
}: {
  shot: Shot | null;
  onShot: (shot: Shot | null) => void;
  onUse: () => void;
  uploading: boolean;
  error: string | null;
}) {
  const [problem, setProblem] = useState<string | null>(null);

  async function accept(file: File) {
    const invalid = photoProblem(file);
    setProblem(invalid);
    if (invalid) return;
    try {
      const blob = await compressImage(file);
      onShot({ blob, previewUrl: URL.createObjectURL(blob) });
    } catch {
      setProblem("No pudimos leer la imagen. Prueba con otra.");
    }
  }

  return (
    <section className="flex flex-col gap-3 p-4">
      <p className="text-[13px] font-semibold text-text-muted">Paso 1 de 2</p>
      <h1 className="text-[26px] font-bold">Toma una foto del problema</h1>
      {(problem || error) && (
        <p role="alert" className="text-sm font-medium text-danger">
          {problem ?? error}
        </p>
      )}
      {shot ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local */}
          <img src={shot.previewUrl} alt="Vista previa de tu foto" className="max-h-[55dvh] w-full rounded-card object-contain bg-sidebar" />
          <Button onClick={onUse} disabled={uploading} block>
            {uploading ? "Subiendo foto…" : error ? "Reintentar" : "Usar esta foto"}
          </Button>
          <Button variant="secondary" onClick={() => onShot(null)} disabled={uploading} block>
            Repetir
          </Button>
        </>
      ) : (
        <div className="flex min-h-[55dvh] flex-col justify-end rounded-card bg-sidebar p-4 text-white">
          <div aria-hidden className="mb-4 flex-1 rounded-2xl border-2 border-dashed border-white/40" />
          <div className="flex items-center justify-between">
            <FileButton onFile={accept} className="flex min-h-11 w-20 flex-col items-center text-xs font-semibold">
              <Images aria-hidden size={22} /> Galería
            </FileButton>
            <FileButton capture onFile={accept} className="flex flex-col items-center gap-1 text-xs font-semibold">
              <span className="flex size-18 items-center justify-center rounded-full border-4 border-white bg-primary">
                <Camera aria-hidden size={28} />
              </span>
              Tomar foto
            </FileButton>
            <Link href="/mis-reportes" className="flex min-h-11 w-20 flex-col items-center text-xs font-semibold">
              <X aria-hidden size={22} /> Cancelar
            </Link>
          </div>
        </div>
      )}
      <p className="text-xs text-text-muted">No usamos GPS en la foto. Evita fotografiar rostros.</p>
    </section>
  );
}
