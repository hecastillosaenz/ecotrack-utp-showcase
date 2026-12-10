"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { photoProblem } from "@/lib/domain/photo";
import { compressImage, uploadPhoto } from "@/lib/photo-client";
import { removeAvatar, requestAvatarUpload, saveAvatar } from "./actions";

const AVATAR_SIDE = 512;

export function AvatarForm({ name, url, email, role }: { name: string; url: string | null; email: string; role: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(file: File) {
    const problem = photoProblem(file);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      const blob = await compressImage(file, AVATAR_SIDE);
      const ticket = await requestAvatarUpload();
      if (!ticket.ok) throw new Error(ticket.error);
      await uploadPhoto(ticket.data.url, blob);
      const saved = await saveAvatar(ticket.data.photoKey);
      if (!saved.ok) throw new Error(saved.error);
      router.refresh();
    } catch {
      setError("No se pudo subir la foto. Inténtalo de nuevo.");
    }
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    const result = await removeAvatar();
    setError(result.ok ? null : result.error);
    if (result.ok) router.refresh();
    setBusy(false);
  }

  return (
    <Card className="flex flex-col items-center gap-3 p-6 text-center">
      <ProfileAvatar name={name} url={url} className="size-28 bg-primary-soft text-3xl text-primary" />
      <div>
        <p className="font-display text-xl font-bold">{name}</p>
        <p className="text-sm text-text-muted">{email}</p>
        <p className="text-sm text-text-muted">{role}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <label
          className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border border-primary bg-surface px-5 text-[15px] font-semibold text-primary hover:bg-primary-soft focus-within:outline-2 ${busy ? "pointer-events-none opacity-50" : ""}`}
        >
          {busy ? "Guardando…" : url ? "Cambiar foto" : "Subir foto"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void choose(file);
            }}
          />
        </label>
        {url && (
          <Button variant="ghost" onClick={remove} disabled={busy}>
            Quitar foto
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </Card>
  );
}
