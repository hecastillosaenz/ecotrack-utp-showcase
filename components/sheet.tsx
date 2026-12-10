"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

/** Hoja inferior sobre <dialog>: foco atrapado y cierre con Escape sin librerías. */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="m-auto mb-0 max-h-[90dvh] w-full max-w-lg rounded-t-3xl p-5 backdrop:bg-black/50 sm:mb-auto sm:rounded-3xl"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" aria-label="Cerrar" onClick={onClose} className="flex size-11 items-center justify-center">
          <X aria-hidden size={22} />
        </button>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </dialog>
  );
}
