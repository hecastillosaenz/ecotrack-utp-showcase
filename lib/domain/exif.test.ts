import { describe, expect, it } from "vitest";
import { stripJpegMetadata } from "./exif";

const segment = (marker: number, text: string) => [0xff, marker, 0, text.length + 2, ...Buffer.from(text)];

describe("EXIF", () => {
  it("elimina APP1 y conserva el resto", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, ...segment(0xe0, "JFIF"), ...segment(0xe1, "Exif GPS"), 0xff, 0xda, 1, 2, 0xff, 0xd9]);
    const clean = Buffer.from(stripJpegMetadata(jpeg)!);
    expect(clean.includes("GPS")).toBe(false);
    expect(clean.includes("JFIF")).toBe(true);
    expect([...clean.subarray(-6)]).toEqual([0xff, 0xda, 1, 2, 0xff, 0xd9]);
  });
  it("rechaza lo que no es JPEG", () => {
    expect(stripJpegMetadata(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});
