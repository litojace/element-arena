/**
 * Paint every Stonewool Vale picture (docs/story-scenery.md, "Painted when
 * the game is built"). Run in a browser page by scripts/story-paint, which
 * saves each as WebP into scenery/painted/. Never loaded by the game: it
 * shows the pictures.
 */
import { SOFT_PICTURES, VALE_PICTURES, type ScenePicture } from "./vale";

/** WebP quality: soft textures and thin warm lines, no visible loss. */
const QUALITY = 0.88;
/** How much smaller an out-of-focus picture is kept: blur hides the pixels. */
const SOFT_SCALE = 0.5;

function canvasFor(w: number, h: number, opaque = false) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { alpha: !opaque });
  if (!c) throw new Error(`story-paint: no 2D context for ${w}×${h}`);
  return { canvas, c };
}

function painted(name: string, p: ScenePicture) {
  const { canvas, c } = canvasFor(p.w, p.h, p.opaque);
  try {
    p.paint(c);
  } catch (error) {
    throw new Error(
      `story-paint: ${name} (${p.w}×${p.h}) failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return canvas;
}

/** `source` blurred by `blur` px and kept at SOFT_SCALE of its size. */
function soft(source: HTMLCanvasElement, blur: number, opaque: boolean) {
  const w = Math.round(source.width * SOFT_SCALE),
    h = Math.round(source.height * SOFT_SCALE);
  const { canvas, c } = canvasFor(w, h, opaque);
  // Blur at full size (no hard edge at the borders: the picture is drawn
  // again past them), then scale down.
  const big = canvasFor(source.width, source.height, opaque);
  big.c.filter = `blur(${blur}px)`;
  big.c.drawImage(source, 0, 0);
  big.c.filter = "none";
  c.drawImage(big.canvas, 0, 0, w, h);
  big.canvas.width = big.canvas.height = 0;
  return canvas;
}

function webp(canvas: HTMLCanvasElement) {
  const data = canvas.toDataURL("image/webp", QUALITY);
  if (!data.startsWith("data:image/webp;base64,"))
    throw new Error("story-paint: this browser can't write WebP");
  return data.slice(data.indexOf(",") + 1);
}

/** Every picture by name, as base64 WebP. `only` limits it to some names. */
export function paintScenery(only?: readonly string[]): Record<string, string> {
  const want = (name: string) => !only?.length || only.includes(name);
  const out: Record<string, string> = {};
  const canvases: Record<string, HTMLCanvasElement> = {};
  for (const [name, p] of Object.entries(VALE_PICTURES) as [
    string,
    ScenePicture,
  ][]) {
    const needed =
      want(name) ||
      Object.entries(SOFT_PICTURES).some(
        ([s, v]) => want(s) && v.from === name,
      );
    if (!needed) continue;
    canvases[name] = painted(name, p);
    if (want(name)) out[name] = webp(canvases[name]);
  }
  for (const [name, { from, blur }] of Object.entries(SOFT_PICTURES)) {
    if (!want(name)) continue;
    const opaque = !!(VALE_PICTURES[from] as ScenePicture).opaque;
    out[name] = webp(soft(canvases[from], blur, opaque));
  }
  for (const canvas of Object.values(canvases))
    canvas.width = canvas.height = 0;
  return out;
}
