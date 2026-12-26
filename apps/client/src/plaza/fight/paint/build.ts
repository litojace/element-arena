/**
 * Paint the fishing close-up's pictures (docs/fishing-scene.md). Run in a
 * browser page by scripts/fishing-scene, which saves each as WebP into
 * plaza/fight/painted/. Never loaded by the game: it shows the pictures.
 */
import { PIECES, type PieceId } from "../pieces";
import { asNight } from "./brush";
import { PLAZA_POND, WOODS_LAKE } from "./far-side";
import { NEAR, canvas, paintFar } from "./pictures";

/** WebP quality: soft textures and thin warm lines, no visible loss. */
const QUALITY = 0.86;

/** Mirrored (its light from the right) and `k` of its size, as WebP. */
function webp(cv: HTMLCanvasElement, k = 1) {
  const out = canvas(
    Math.round(cv.width * k),
    Math.round(cv.height * k),
    (c) => {
      c.imageSmoothingQuality = "high";
      c.translate(cv.width * k, 0);
      c.scale(-k, k);
      c.drawImage(cv, 0, 0);
    },
  );
  const data = out.toDataURL("image/webp", QUALITY);
  if (!data.startsWith("data:image/webp;base64,"))
    throw new Error("fishing-scene: this browser can't write WebP");
  return data.slice(data.indexOf(",") + 1);
}

/** Every picture by its name, as base64 WebP. */
export function paintAll(plan: string): Record<string, string> {
  const out: Record<string, string> = {};
  const far = paintFar(plan === "woods" ? WOODS_LAKE : PLAZA_POND);
  for (const [name, cv] of Object.entries(far))
    out[name] = webp(cv, name.startsWith("sky") ? 0.5 : 1);
  for (const id of Object.keys(PIECES) as PieceId[]) {
    const { w, h } = PIECES[id];
    const day = canvas(w, h, (c) => NEAR[id](c, w, h));
    out[`${id}-day`] = webp(day);
    asNight(day, id === "clouds" ? 0.3 : 0.1);
    out[`${id}-night`] = webp(day);
  }
  return out;
}
