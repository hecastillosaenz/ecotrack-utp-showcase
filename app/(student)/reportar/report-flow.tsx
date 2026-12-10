"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AiResult } from "@/lib/ai/contract";
import type { LocationNode } from "@/lib/domain/locations";
import { uploadPhoto } from "@/lib/photo-client";
import type { ProductEvent } from "@/lib/product-events";
import { logProductEvent } from "@/lib/product-events-action";
import { checkDuplicate, createIncident, requestPhotoUpload } from "./actions";
import { DetailsStep, type ReportForm } from "./details-step";
import { DuplicateDialog, type Duplicate } from "./duplicate-dialog";
import { PhotoStep, type Shot } from "./photo-step";
import { useAiSuggestion } from "./use-ai-suggestion";

const UPLOAD_ERROR = "No se pudo subir la foto. Inténtalo de nuevo.";
const SEND_ERROR = "No se pudo enviar. Tu reporte sigue aquí; inténtalo de nuevo.";

const EMPTY: ReportForm = {
  category: "C6",
  confirmed: false,
  description: "",
  descriptionTouched: false,
  locationId: null,
  hasRisk: false,
};

/** La sugerencia solo rellena lo que la persona no ha tocado. */
function applySuggestion(form: ReportForm, result: AiResult): ReportForm {
  const inconclusive = result.needs_review;
  return {
    ...form,
    category: form.confirmed ? form.category : inconclusive ? "C6" : result.category,
    confirmed: form.confirmed || !inconclusive,
    description: form.descriptionTouched || inconclusive ? form.description : result.description,
  };
}

export function ReportFlow({ nodes, aiEnabled }: { nodes: LocationNode[]; aiEnabled: boolean }) {
  const router = useRouter();
  const [ids] = useState(() => ({ incident: crypto.randomUUID(), request: crypto.randomUUID() }));
  const [shot, setShot] = useState<Shot | null>(null);
  const [photoKey, setPhotoKey] = useState<string | null>(null);
  const [form, setForm] = useState<ReportForm>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState<Duplicate | null>(null);
  const logged = useRef(new Set<ProductEvent>());

  const track = useCallback(
    (name: ProductEvent) => {
      if (logged.current.has(name)) return;
      logged.current.add(name);
      void logProductEvent(ids.request, name).catch(() => {});
    },
    [ids],
  );
  useEffect(() => track("report_started"), [track]);

  const update = (patch: Partial<ReportForm>) => {
    if (patch.confirmed) track("category_confirmed");
    setForm((current) => ({ ...current, ...patch }));
  };
  const onResult = useCallback((result: AiResult) => setForm((f) => applySuggestion(f, result)), []);
  const { state: ai, analyze } = useAiSuggestion(aiEnabled, onResult);

  async function confirmPhoto() {
    setBusy(true);
    setError(null);
    try {
      const ticket = await requestPhotoUpload(ids.incident);
      if (!ticket.ok) throw new Error(ticket.error);
      await uploadPhoto(ticket.data.url, shot!.blob);
      setPhotoKey(ticket.data.photoKey);
      track("photo_added");
      void analyze(ids.incident, ticket.data.photoKey);
    } catch {
      setError(UPLOAD_ERROR);
    }
    setBusy(false);
  }

  async function send() {
    setBusy(true);
    setError(null);
    const suggested = ai.phase === "done" && !ai.result.needs_review ? ai.result.category : null;
    try {
      const result = await createIncident({
        id: ids.incident,
        clientRequestId: ids.request,
        category: form.category,
        categorySuggested: suggested,
        description: form.description,
        locationId: form.locationId!,
        hasRisk: form.hasRisk,
        photoKey: photoKey!,
      });
      if (result.ok) {
        track("category_confirmed");
        track("report_submitted");
        router.push(`/reportar/enviado/${result.data.code}`);
        return;
      }
      setError(result.error);
    } catch {
      setError(SEND_ERROR);
    }
    track("report_failed");
    setBusy(false);
  }

  async function submit() {
    setBusy(true);
    // Si la consulta de duplicados falla, no bloquea el envío.
    const found = await checkDuplicate(ids.incident, form.locationId!, form.category).catch(() => null);
    if (found?.ok && found.data) {
      setDuplicate(found.data);
      setBusy(false);
      return;
    }
    await send();
  }

  if (!shot || !photoKey) {
    return (
      <PhotoStep
        shot={shot}
        onShot={(next) => {
          setShot(next);
          setPhotoKey(null);
          setError(null);
        }}
        onUse={confirmPhoto}
        uploading={busy}
        error={error}
      />
    );
  }

  return (
    <>
      <DetailsStep
        form={form}
        update={update}
        ai={ai}
        shot={shot}
        nodes={nodes}
        sending={busy}
        error={error}
        onChangePhoto={() => {
          setShot(null);
          setPhotoKey(null);
        }}
        onSubmit={submit}
      />
      {duplicate && (
        <DuplicateDialog
          match={duplicate}
          onSame={() =>
            router.push(duplicate.ownId ? `/mis-reportes/${duplicate.ownId}` : `/mis-reportes?existente=${duplicate.code}`)
          }
          onDifferent={() => {
            setDuplicate(null);
            void send();
          }}
        />
      )}
    </>
  );
}
