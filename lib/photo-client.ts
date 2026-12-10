import { MAX_SIDE, fitWithin } from "./domain/photo";

/** Reexporta como JPEG de máximo 1600 px (o `maxSide`); al redibujar se pierde el EXIF (y el GPS). */
export async function compressImage(file: File, maxSide = MAX_SIDE): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { width, height } = fitWithin(bitmap.width, bitmap.height, maxSide);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob"))), "image/jpeg", 0.8),
  );
}

export async function uploadPhoto(url: string, photo: Blob): Promise<void> {
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: photo,
  });
  if (!response.ok) throw new Error(`upload ${response.status}`);
}
