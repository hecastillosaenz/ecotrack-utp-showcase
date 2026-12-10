"use client";

import { Camera } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { photoProblem } from "@/lib/domain/photo";
import { compressImage, uploadPhoto } from "@/lib/photo-client";
import { requestClosureUpload, resolveIncident } from "../actions";

/** M3: foto de evidencia obligatoria y nota opcional. */
export function ResolveSheet({ incidentId, onClose }: { incidentId: string; onClose: () => void }) {
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(file: File) {
    const problem = photoProblem(file);
    setError(problem);
    if (problem) return;
    try {
      const blob = await compressImage(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setError("No pudimos leer la imagen. Prueba con otra.");
    }
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const ticket = await requestClosureUpload(incidentId);
      if (!ticket.ok) throw new Error(ticket.error);
      await uploadPhoto(ticket.data.url, photo!.blob);
      const result = await resolveIncident(incidentId, ticket.data.photoKey, note);
      if (result.ok) return onClose();
      setError(result.error);
    } catch {
      setError("No se pudo subir la foto. Inténtalo de nuevo.");
    }
    setBusy(false);
  }

  return (
    <Sheet title="Resolver incidencia" onClose={onClose}>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- vista previa local
        <img src={photo.url} alt="Evidencia del trabajo" className="max-h-56 rounded-field object-contain" />
      )}
      <label className={buttonVariants({ variant: "secondary", className: "cursor-pointer focus-within:outline-2" })}>
        <Camera aria-hidden size={20} />
        {photo ? "Cambiar foto" : "Foto de evidencia"}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => e.target.files?.[0] && choose(e.target.files[0])}
        />
      </label>
      <label htmlFor="closure-note" className="text-[13px] font-semibold">
        Nota de cierre (opcional)
      </label>
      <textarea id="closure-note" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputClass} py-2`} />
      {!photo && <p className="text-xs text-text-muted">Agrega la foto de evidencia para poder cerrar.</p>}
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <Button onClick={submit} disabled={!photo || busy} block>
        {busy ? "Guardando…" : "Marcar como resuelta"}
      </Button>
    </Sheet>
  );
}
