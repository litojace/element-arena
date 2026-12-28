/**
 * Paint the water's pieces (docs/water.md). Run in a browser page by
 * scripts/water-paint, which saves each as WebP into water/painted/. Never
 * loaded by the game: it shows the pictures.
 */
import type { SheetName } from "../sheets";
import { PAINT } from "./pieces";

/** WebP quality: soft light and dark, no visible loss. */
const QUALITY = 0.9;

/** Every piece by its name, as base64 WebP. */
export function paintAll(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const name of Object.keys(PAINT) as SheetName[]) {
    const data = PAINT[name]().toDataURL("image/webp", QUALITY);
    if (!data.startsWith("data:image/webp;base64,"))
      throw new Error("water-paint: this browser can't write WebP");
    out[name] = data.slice(data.indexOf(",") + 1);
  }
  return out;
}
